import "server-only";

import { z } from "zod";

import { fail, type FieldErrors, ok } from "@/lib/result";
import { type Locale, LOCALES } from "@/platform/tenant/locales";
import { getVenue } from "@/platform/tenant/registry";
import { venueAction } from "@/server/action";
import {
  recordAudit,
  TRANSLATION_KINDS,
  translationEntries,
  type TranslationEntry,
  translationField,
  type TranslationKind,
  type TranslationWrite,
  withVenue,
  writeTranslations,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

/**
 * SCR-112 (D-29; QR-26, REQ-026): what is untranslated, per language, and one form that fills
 * many fields of one language at once. The venue's languages come from its registry record
 * (build time: they shape the routes, K-52); Turkish is edited on each record's own page.
 */
export const PAGE_SIZE = 40;

export const KIND_LABELS: Record<TranslationKind, string> = {
  menu: "Menü",
  section: "Bölüm",
  item: "Ürün",
  group: "Seçenek grubu",
  option: "Seçenek",
  story: "Hikâye",
  media: "Fotoğraf",
};

export const FIELD_LABELS: Record<string, string> = {
  name: "Ad",
  description: "Açıklama",
  ingredients: "Bileşenler",
  origin: "Köken",
  title: "Başlık",
  summary: "Özet",
  bodyMd: "Metin",
  alt: "Alt metin",
};

export type TargetLocale = Exclude<Locale, "tr">;

/** The venue's languages other than Turkish, in registry order. */
export function targetLocales(slug: string): TargetLocale[] {
  const locales = getVenue(slug)?.locales ?? [];
  return locales.filter(
    (locale): locale is TargetLocale =>
      locale !== "tr" && (LOCALES as readonly string[]).includes(locale),
  );
}

export const inputName = (entry: Pick<TranslationEntry, "kind" | "id" | "field">) =>
  `t:${entry.kind}:${entry.id}:${entry.field}`;

const present = (text: string | undefined) => Boolean(text?.trim());

export type TranslationsQuery = {
  locale: TargetLocale;
  show: "missing" | "all";
  kind: TranslationKind | null;
  page: number;
};

export async function translationsView(venueId: string, slug: string, query: TranslationsQuery) {
  const all = await withVenue(venueId, (tx) => translationEntries(tx));
  const progress = targetLocales(slug).map((locale) => {
    const done = all.filter((entry) => present(entry.text[locale])).length;
    return { locale, done, total: all.length };
  });
  const filtered = all.filter(
    (entry) =>
      (query.kind === null || entry.kind === query.kind) &&
      (query.show === "all" || !present(entry.text[query.locale])),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, query.page), pages);
  return {
    progress,
    count: filtered.length,
    page,
    pages,
    entries: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}

/** Form fields → writes; names outside the register and over-long texts are refused. */
export function parseTranslationForm(fields: Record<string, unknown>): {
  writes: TranslationWrite[];
  errors: FieldErrors;
} {
  const writes: TranslationWrite[] = [];
  const errors: FieldErrors = {};
  for (const [name, raw] of Object.entries(fields)) {
    const match = /^t:([a-z]+):([0-9a-f-]{36}):([A-Za-z]+)$/.exec(name);
    if (!match || typeof raw !== "string") continue;
    const [, kind = "", id = "", field = ""] = match;
    const spec = translationField(kind, field);
    if (!spec || !z.uuid().safeParse(id).success) continue;
    const text = raw.trim();
    if (text.length > spec.max) {
      errors[name] = [`En çok ${String(spec.max)} karakter.`];
      continue;
    }
    writes.push({ kind: kind as TranslationKind, id, field, text });
  }
  return { writes, errors };
}

export const saveTranslations = venueAction({
  permission: "content.edit",
  refresh: ["menu", "stories"],
  schema: z.object({ venueId: z.uuid(), dil: z.enum(LOCALES) }).loose(),
  handler: async (input, ctx) => {
    const locale = input.dil;
    if (locale === "tr" || !targetLocales(ctx.slug).includes(locale)) {
      return fail("validation", { message: "Bu dil mekânın dilleri arasında değil." });
    }
    const { writes, errors } = parseTranslationForm(input);
    if (Object.keys(errors).length > 0) return fail("validation", { fieldErrors: errors });
    if (writes.length > PAGE_SIZE * 4) {
      return fail("validation", { message: "Tek seferde çok fazla alan gönderildi." });
    }
    const changed = await writeTranslations(ctx.tx, locale, writes);
    if (changed > 0) {
      await recordAudit(ctx.tx, {
        venueId: ctx.venueId,
        actorId: ctx.session.user.id,
        action: "content.translations_saved",
        entity: "translation",
        entityId: ctx.venueId,
        changes: { [locale]: { from: null, to: changed } },
        ipHash: hashIp(ctx.ip),
      });
    }
    return ok({ changed });
  },
});

export function isTranslationKind(value: string | undefined): value is TranslationKind {
  return (TRANSLATION_KINDS as readonly string[]).includes(value ?? "");
}
