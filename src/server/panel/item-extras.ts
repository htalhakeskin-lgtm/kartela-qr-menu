import "server-only";

import { z } from "zod";

import { fail, type FieldErrors, ok } from "@/lib/result";
import { venueAction } from "@/server/action";
import {
  type ExtrasValues,
  itemDetail,
  itemExtras,
  knownItemIds,
  knownMediaId,
  listItems,
  mediaChoices,
  recordAudit,
  saveItemExtrasRows,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

/**
 * SCR-106 second half (D-25; REQ-009, BR-ILS-001): the product's photo from the venue's media,
 * "Yanına" pairings and suggestions (never the product itself, at most six each), a set's
 * components with quantities, a tasting menu's courses in order.
 */
export const MAX_RELATIONS = 6;
export const COMPONENT_ROWS = 6;
export const COURSE_ROWS = 8;

export async function itemExtrasView(venueId: string, itemId: string) {
  return withVenue(venueId, async (tx) => ({
    extras: await itemExtras(tx, itemId),
    media: await mediaChoices(tx),
    items: (await listItems(tx))
      .filter((item) => item.id !== itemId && item.status !== "archived")
      .map((item) => ({ id: item.id, name: item.name.tr })),
  }));
}

const uuid = z.uuid();
const ids = (value: unknown): string[] =>
  (Array.isArray(value) ? value : []).filter(
    (entry): entry is string => typeof entry === "string" && uuid.safeParse(entry).success,
  );
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** The form into rows (ids not yet checked against the venue); errors name the inputs. */
export function parseExtrasForm(
  fields: Record<string, unknown>,
  itemId: string,
  kind: string,
): { values: ExtrasValues; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const imageId = text(fields.gorsel);
  const pairings = [...new Set(ids(fields.yanina))].filter((id) => id !== itemId);
  const suggestions = [...new Set(ids(fields.oneri))].filter((id) => id !== itemId);
  if (pairings.length > MAX_RELATIONS) errors.yanina = [`En çok ${String(MAX_RELATIONS)} eşleşme.`];
  if (suggestions.length > MAX_RELATIONS) errors.oneri = [`En çok ${String(MAX_RELATIONS)} öneri.`];

  const components: ExtrasValues["components"] = [];
  if (kind === "set") {
    for (let row = 0; row < COMPONENT_ROWS; row += 1) {
      const id = text(fields[`bilesen${String(row)}`]);
      if (!id) continue;
      const qty = Number(text(fields[`adet${String(row)}`]) || "1");
      if (!uuid.safeParse(id).success || id === itemId) continue;
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        errors[`adet${String(row)}`] = ["1 ile 20 arasında bir adet girin."];
        continue;
      }
      if (!components.some((entry) => entry.itemId === id)) components.push({ itemId: id, qty });
    }
  }

  const courses: ExtrasValues["courses"] = [];
  if (kind === "tasting") {
    for (let row = 0; row < COURSE_ROWS; row += 1) {
      const title = text(fields[`durak${String(row)}Baslik`]);
      const linked = text(fields[`durak${String(row)}Urun`]);
      const description = text(fields[`durak${String(row)}Aciklama`]);
      if (!title && !linked && !description) continue;
      if (!title) {
        errors[`durak${String(row)}Baslik`] = ["Durağın adını girin."];
        continue;
      }
      courses.push({
        no: courses.length + 1,
        title: { tr: title.slice(0, 80) },
        itemId: uuid.safeParse(linked).success && linked !== itemId ? linked : null,
        description: description ? { tr: description.slice(0, 240) } : null,
      });
    }
  }

  return {
    values: {
      imageId: uuid.safeParse(imageId).success ? imageId : null,
      pairings: pairings.slice(0, MAX_RELATIONS),
      suggestions: suggestions.slice(0, MAX_RELATIONS),
      components,
      courses,
    },
    errors,
  };
}

export const saveItemExtras = venueAction({
  permission: "content.edit",
  refresh: ["menu"],
  schema: z.object({ venueId: z.uuid(), itemId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const detail = await itemDetail(ctx.tx, input.itemId);
    if (!detail) return fail("notFound");
    const { values, errors } = parseExtrasForm(input, input.itemId, detail.item.kind);
    if (Object.keys(errors).length > 0) return fail("validation", { fieldErrors: errors });
    if (values.imageId && !(await knownMediaId(ctx.tx, values.imageId))) values.imageId = null;
    const known = await knownItemIds(ctx.tx, [
      ...values.pairings,
      ...values.suggestions,
      ...values.components.map((row) => row.itemId),
      ...values.courses.flatMap((row) => (row.itemId ? [row.itemId] : [])),
    ]);
    values.pairings = values.pairings.filter((id) => known.has(id));
    values.suggestions = values.suggestions.filter((id) => known.has(id));
    values.components = values.components.filter((row) => known.has(row.itemId));
    values.courses = values.courses.map((row) =>
      row.itemId && !known.has(row.itemId) ? { ...row, itemId: null } : row,
    );
    await saveItemExtrasRows(ctx.tx, ctx.venueId, input.itemId, values);
    await recordAudit(ctx.tx, {
      venueId: ctx.venueId,
      actorId: ctx.session.user.id,
      action: "content.item_extras",
      entity: "item",
      entityId: input.itemId,
      changes: {
        imageId: { from: detail.item.imageId, to: values.imageId },
        relations: { from: null, to: values.pairings.length + values.suggestions.length },
      },
      ipHash: hashIp(ctx.ip),
    });
    return ok(null);
  },
});
