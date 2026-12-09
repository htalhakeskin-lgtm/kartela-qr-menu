import "server-only";

import { z } from "zod";

import { fail, type FieldErrors, ok } from "@/lib/result";
import { slugify } from "@/lib/text";
import type { MenuSchedule } from "@/platform/menu/schedule";
import { MENU_KINDS } from "@/platform/menu/vocabulary";
import { venueAction, type VenueContext } from "@/server/action";
import {
  deleteMenu,
  deleteSection,
  insertMenu,
  insertSection,
  listMenus,
  menuSectionsOf,
  menuSlugTaken,
  type MenuValues,
  moveMenu,
  moveSection,
  type PanelMenu,
  type PanelSection,
  recordAudit,
  sectionOf,
  updateMenu,
  updateSection,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import { translatedField } from "./form-text";

/**
 * Menus and sections (SCR-103, SCR-104; REQ-024, BR-MNU-001): name in every language, kind,
 * days and time windows, what shows outside the window, the order; sections in one level of
 * nesting, ordered by up / down (keyboard and touch alike, 13-yonetim-paneli §7). Managers and
 * owners (`content.edit`); every write refreshes only this venue's menu pages (REQ-016).
 */
export const MENU_KIND_LABELS: Record<(typeof MENU_KINDS)[number], string> = {
  all_day: "Gün boyu",
  breakfast: "Kahvaltı",
  lunch: "Öğle",
  evening: "Akşam",
  night: "Gece",
  daily: "Günün menüsü",
  tasting: "Tadım",
  drinks: "İçecekler",
};

export async function menusView(venueId: string): Promise<PanelMenu[]> {
  return withVenue(venueId, (tx) => listMenus(tx));
}

export async function menuView(
  venueId: string,
  menuId: string,
): Promise<{ menu: PanelMenu; sections: PanelSection[] } | null> {
  if (!z.uuid().safeParse(menuId).success) return null;
  return withVenue(venueId, async (tx) => {
    const menu = (await listMenus(tx)).find((entry) => entry.id === menuId);
    if (!menu) return null;
    return { menu, sections: await menuSectionsOf(tx, menuId) };
  });
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** The menu form's fields into stored values; errors name the form's inputs. */
export function parseMenuForm(fields: Record<string, unknown>): {
  values: MenuValues | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const name = translatedField(fields, "ad", errors, { required: true, max: 60 });
  const kind = MENU_KINDS.find((entry) => entry === fields.tur) ?? "all_day";
  const days = ([1, 2, 3, 4, 5, 6, 7] as const).filter(
    (day) => fields[`gun${String(day)}`] === "on",
  );
  const windows: { start: string; end: string }[] = [];
  for (const index of [1, 2]) {
    const start =
      typeof fields[`pencere${String(index)}Baslangic`] === "string"
        ? String(fields[`pencere${String(index)}Baslangic`])
        : "";
    const end =
      typeof fields[`pencere${String(index)}Bitis`] === "string"
        ? String(fields[`pencere${String(index)}Bitis`])
        : "";
    if (!start && !end) continue;
    if (!TIME.test(start) || !TIME.test(end)) {
      errors[`pencere${String(index)}Baslangic`] = [
        "Başlangıç ve bitiş saatini 08:00 biçiminde girin.",
      ];
      continue;
    }
    windows.push({ start, end });
  }
  const schedule: MenuSchedule = {
    ...(days.length > 0 && days.length < 7 ? { days: days } : {}),
    ...(windows.length > 0 ? { windows } : {}),
  };
  if (!name || Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      name,
      kind,
      schedule: Object.keys(schedule).length > 0 ? schedule : null,
      outsideWindow: fields.disarida === "hide" ? "hide" : "dim",
    },
    errors,
  };
}

function audit(
  ctx: VenueContext,
  action: string,
  entity: string,
  entityId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity,
    entityId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

const write = { permission: "content.edit" as const, refresh: ["menu"] as const };
const formSchema = z.object({ venueId: z.uuid() }).loose();

export const createMenu = venueAction({
  ...write,
  schema: formSchema,
  handler: async (input, ctx) => {
    const { values, errors } = parseMenuForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const base = slugify(values.name.tr) || "menu";
    let slug = base;
    for (let n = 2; await menuSlugTaken(ctx.tx, slug); n += 1) slug = `${base}-${String(n)}`;
    const id = await insertMenu(ctx.tx, ctx.venueId, slug, values);
    await audit(ctx, "content.menu_created", "menu", id, {
      name: { from: null, to: values.name.tr },
    });
    return ok({ id });
  },
});

export const saveMenu = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), menuId: z.uuid(), surum: z.coerce.number().int() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseMenuForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const before = (await listMenus(ctx.tx)).find((menu) => menu.id === input.menuId);
    if (!before) return fail("notFound");
    if (!(await updateMenu(ctx.tx, input.menuId, input.surum, values))) return fail("conflict");
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const key of ["name", "kind", "schedule", "outsideWindow"] as const) {
      if (JSON.stringify(before[key]) !== JSON.stringify(values[key])) {
        changes[key] = { from: before[key], to: values[key] };
      }
    }
    await audit(ctx, "content.menu_updated", "menu", input.menuId, changes);
    return ok(null);
  },
});

export const removeMenu = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), menuId: z.uuid() }),
  handler: async ({ menuId }, ctx) => {
    const menus = await listMenus(ctx.tx);
    const menu = menus.find((entry) => entry.id === menuId);
    if (!menu) return fail("notFound");
    if (menus.length === 1) {
      return fail("forbidden", {
        message: "Mekânın tek menüsü silinemez; önce yeni bir menü ekleyin.",
      });
    }
    await deleteMenu(ctx.tx, menuId);
    await audit(ctx, "content.menu_deleted", "menu", menuId, {
      name: { from: menu.name.tr, to: null },
    });
    return ok(null);
  },
});

const direction = z.enum(["up", "down"]);

export const reorderMenu = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), menuId: z.uuid(), yon: direction }),
  handler: async ({ menuId, yon }, ctx) => {
    if (!(await moveMenu(ctx.tx, menuId, yon))) return fail("notFound");
    await audit(ctx, "content.menu_moved", "menu", menuId, { sort: { from: null, to: yon } });
    return ok(null);
  },
});

export const createSection = venueAction({
  ...write,
  schema: z
    .object({
      venueId: z.uuid(),
      menuId: z.uuid(),
      ustBolum: z.union([z.literal(""), z.uuid()]).default(""),
    })
    .loose(),
  handler: async (input, ctx) => {
    const errors: FieldErrors = {};
    const name = translatedField(input, "ad", errors, { required: true, max: 60 });
    if (!name) return fail("validation", { fieldErrors: errors });
    if (!(await listMenus(ctx.tx)).some((menu) => menu.id === input.menuId))
      return fail("notFound");
    let parentId: string | null = null;
    if (input.ustBolum) {
      const parent = await sectionOf(ctx.tx, input.ustBolum);
      if (!parent || parent.menuId !== input.menuId) return fail("notFound");
      if (parent.parentId) {
        return fail("validation", { message: "Bölümler en çok iki düzey iç içe olabilir." });
      }
      parentId = parent.id;
    }
    const id = await insertSection(ctx.tx, ctx.venueId, input.menuId, parentId, name);
    await audit(ctx, "content.section_created", "menu_section", id, {
      name: { from: null, to: name.tr },
    });
    return ok({ id });
  },
});

export const saveSection = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), sectionId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const errors: FieldErrors = {};
    const name = translatedField(input, "ad", errors, { required: true, max: 60 });
    const description = translatedField(input, "aciklama", errors, { required: false, max: 240 });
    if (!name || Object.keys(errors).length > 0) return fail("validation", { fieldErrors: errors });
    if (!(await sectionOf(ctx.tx, input.sectionId))) return fail("notFound");
    await updateSection(ctx.tx, input.sectionId, { name, description: description ?? null });
    await audit(ctx, "content.section_updated", "menu_section", input.sectionId, {
      name: { from: null, to: name.tr },
    });
    return ok(null);
  },
});

export const reorderSection = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), sectionId: z.uuid(), yon: direction }),
  handler: async ({ sectionId, yon }, ctx) => {
    const section = await sectionOf(ctx.tx, sectionId);
    if (!section) return fail("notFound");
    if (!(await moveSection(ctx.tx, section, yon))) return fail("notFound");
    return ok(null);
  },
});

export const removeSection = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), sectionId: z.uuid() }),
  handler: async ({ sectionId }, ctx) => {
    if (!(await sectionOf(ctx.tx, sectionId))) return fail("notFound");
    await deleteSection(ctx.tx, sectionId);
    await audit(ctx, "content.section_deleted", "menu_section", sectionId, {
      section: { from: sectionId, to: null },
    });
    return ok(null);
  },
});
