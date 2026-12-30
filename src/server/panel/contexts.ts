import "server-only";

import { z } from "zod";

import { fail, type FieldErrors, ok } from "@/lib/result";
import { CONTEXT_KINDS, type ContextKind } from "@/platform/menu/vocabulary";
import { getVenue, localeMenuPath, venueOrigin } from "@/platform/tenant/registry";
import { venueAction, type VenueContext } from "@/server/action";
import {
  contextById,
  type ContextValues,
  deleteContext,
  insertContexts,
  listContexts,
  recordAudit,
  takenContextCodes,
  updateContext,
  withVenue,
} from "@/server/db/tenant";
import { signPrintToken } from "@/server/print-link";
import { hashIp } from "@/server/request";

/**
 * SCR-114 (D-31; QR-28, REQ-028, BR-BGL-001): tables, rooms, sunbeds and zones with the short code
 * their QR carries, added one by one or as a numbered range, and the signed link to the printable
 * cards (SCR-012). The visitor page applies a code only when the venue lists it (ADR-0005).
 */
export const CONTEXT_KIND_LABELS: Record<ContextKind, string> = {
  table: "Masa",
  room: "Oda",
  sunbed: "Şezlong",
  zone: "Bölge",
};

/** Default code prefix per kind: M12, O204, S7, B-bahce. */
const PREFIX: Record<ContextKind, string> = { table: "M", room: "O", sunbed: "S", zone: "B" };

/** At most this many contexts are added by one range. */
export const RANGE_MAX = 100;

const CODE = /^[A-Za-z0-9-]{1,16}$/;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** "Bahçe 3" → "Bahce-3": ASCII letters and digits, dashes between words. */
function codePart(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replaceAll("ı", "i")
    .replaceAll("İ", "I")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function defaultCode(kind: ContextKind, name: string): string {
  const part = codePart(name);
  const joiner = /^\d/.test(part) ? "" : "-";
  return `${PREFIX[kind]}${joiner}${part}`.slice(0, 16);
}

export function parseContextForm(fields: Record<string, unknown>): {
  values: ContextValues | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const kind = CONTEXT_KINDS.find((entry) => entry === fields.tur) ?? "table";
  const name = text(fields.ad);
  const zone = text(fields.bolge) || null;
  if (!name) errors.ad = ["Ad ya da numara girin (ör. 12, Bahçe)."];
  else if (name.length > 40) errors.ad = ["En çok 40 karakter."];
  if (zone && zone.length > 40) errors.bolge = ["En çok 40 karakter."];
  const code = text(fields.kod) || (name ? defaultCode(kind, name) : "");
  if (name && !CODE.test(code)) {
    errors.kod = ["Kod yalnızca harf, rakam ve tire; en çok 16 karakter (ör. M12)."];
  }
  if (Object.keys(errors).length > 0) return { values: null, errors };
  return { values: { code, kind, name, zone }, errors };
}

export function parseRangeForm(fields: Record<string, unknown>): {
  values: ContextValues[] | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const kind = CONTEXT_KINDS.find((entry) => entry === fields.aralikTur) ?? "table";
  const zone = text(fields.aralikBolge) || null;
  const number = (name: string) => {
    const raw = text(fields[name]);
    return /^\d{1,4}$/.test(raw) ? Number.parseInt(raw, 10) : null;
  };
  const first = number("ilk");
  const last = number("son");
  if (first === null) errors.ilk = ["Bir sayı girin."];
  if (last === null) errors.son = ["Bir sayı girin."];
  if (first !== null && last !== null) {
    if (last < first) errors.son = ["Son numara ilkinden küçük olamaz."];
    else if (last - first + 1 > RANGE_MAX) {
      errors.son = [`Tek seferde en çok ${String(RANGE_MAX)} kayıt eklenir.`];
    }
  }
  if (zone && zone.length > 40) errors.aralikBolge = ["En çok 40 karakter."];
  if (first === null || last === null || Object.keys(errors).length > 0) {
    return { values: null, errors };
  }
  const values = Array.from({ length: last - first + 1 }, (_, index) => {
    const name = String(first + index);
    return { code: defaultCode(kind, name), kind, name, zone };
  });
  return { values, errors };
}

function audit(
  ctx: VenueContext,
  action: string,
  entityId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "context",
    entityId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

/** Contexts change only the visitor page's list of known codes (the menu payload). */
const write = { permission: "contexts.edit" as const, refresh: ["menu"] as const };

const takenMessage = (codes: string[]) =>
  `Bu kod${codes.length > 1 ? "lar" : ""} zaten kullanılıyor: ${codes.slice(0, 5).join(", ")}${
    codes.length > 5 ? "…" : ""
  }.`;

export const createContext = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseContextForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const taken = await takenContextCodes(ctx.tx, [values.code]);
    if (taken.length > 0) {
      return fail("validation", { fieldErrors: { kod: [takenMessage(taken)] } });
    }
    const [id = ""] = await insertContexts(ctx.tx, ctx.venueId, [values]);
    await audit(ctx, "contexts.created", id, { code: { from: null, to: values.code } });
    return ok({ id });
  },
});

export const createContextRange = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseRangeForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const taken = await takenContextCodes(
      ctx.tx,
      values.map((value) => value.code),
    );
    if (taken.length > 0) {
      return fail("validation", { fieldErrors: { ilk: [takenMessage(taken)] } });
    }
    const ids = await insertContexts(ctx.tx, ctx.venueId, values);
    await audit(ctx, "contexts.created", ids[0] ?? "", {
      code: {
        from: null,
        to: `${values[0]?.code ?? ""} … ${values.at(-1)?.code ?? ""} (${String(ids.length)})`,
      },
    });
    return ok({ count: ids.length });
  },
});

export const saveContext = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), contextId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const before = await contextById(ctx.tx, input.contextId);
    if (!before) return fail("notFound");
    const { values, errors } = parseContextForm({ ...input, kod: text(input.kod) || before.code });
    if (!values) return fail("validation", { fieldErrors: errors });
    const taken = await takenContextCodes(ctx.tx, [values.code], input.contextId);
    if (taken.length > 0) {
      return fail("validation", { fieldErrors: { kod: [takenMessage(taken)] } });
    }
    await updateContext(ctx.tx, input.contextId, values);
    if (before.code !== values.code) {
      await audit(ctx, "contexts.updated", input.contextId, {
        code: { from: before.code, to: values.code },
      });
    }
    return ok(null);
  },
});

export const removeContext = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), contextId: z.uuid() }),
  handler: async ({ contextId }, ctx) => {
    const before = await contextById(ctx.tx, contextId);
    if (!before || !(await deleteContext(ctx.tx, contextId))) return fail("notFound");
    await audit(ctx, "contexts.deleted", contextId, { code: { from: before.code, to: null } });
    return ok(null);
  },
});

function venueUrlBase(slug: string): string {
  const record = getVenue(slug);
  return record ? venueOrigin(record) : "";
}

/** The address a context's QR carries: the venue's own domain, `?b={code}` (ADR-0005). */
export function contextUrl(slug: string, code: string | null): string {
  const record = getVenue(slug);
  const origin = venueUrlBase(slug);
  if (code) return `${origin}/?b=${encodeURIComponent(code)}`;
  return `${origin}${record ? localeMenuPath(record, record.defaultLocale) : "/"}`;
}

export async function contextsView(venueId: string, slug: string) {
  const rows = await withVenue(venueId, (tx) => listContexts(tx));
  return {
    contexts: rows.map((row) => ({ ...row, url: contextUrl(slug, row.code) })),
    venueUrl: contextUrl(slug, null),
    /** The cards, in the venue's theme on the platform host (`/m/{slug}/…`), signed (SCR-012). */
    printUrl: `/m/${slug}/yazdir/qr?imza=${signPrintToken(slug)}`,
    /** The printed lists, public on the venue's own domain (SCR-010, SCR-011). */
    doorListUrl: `${venueUrlBase(slug)}/yazdir/kapi`,
    tableListUrl: `${venueUrlBase(slug)}/yazdir/masa`,
  };
}
