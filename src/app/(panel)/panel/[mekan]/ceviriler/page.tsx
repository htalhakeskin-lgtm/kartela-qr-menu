import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass } from "@/components/panel/ui";
import { formatNumber, formatPercent } from "@/lib/format";
import { RTL_LOCALES } from "@/platform/tenant/locales";
import { getVenue, localeHomePath } from "@/platform/tenant/registry";
import { TRANSLATION_KINDS, type TranslationKind } from "@/server/db/tenant";
import { requireVenuePage } from "@/server/panel/session";
import {
  FIELD_LABELS,
  inputName,
  isTranslationKind,
  KIND_LABELS,
  type TargetLocale,
  targetLocales,
  translationsView,
} from "@/server/panel/translations";

import { type TranslationRow, TranslationsForm } from "./translations-form";

export const metadata: Metadata = { title: "Çeviriler" };

const LOCALE_NAMES: Record<string, string> = {
  en: "İngilizce",
  ar: "Arapça",
  ru: "Rusça",
  de: "Almanca",
};

type Search = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** SCR-112 (D-29): per-language progress, then the untranslated (or all) fields of one language. */
export default async function TranslationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string }>;
  searchParams: Promise<Search>;
}) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Çeviriler" />;

  const locales = targetLocales(venue.slug);
  const record = getVenue(venue.slug);
  const header = (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight">Çeviriler</h1>
      <p className="mt-1 text-muted-foreground">
        Türkçe metin her kaydın kendi sayfasında yazılır; burada diğer diller tamamlanır. Çevirisi
        olmayan alan ziyaretçiye Türkçe gösterilir.
      </p>
    </header>
  );
  if (locales.length === 0 || !record) {
    return (
      <>
        {header}
        <p className="mt-6 text-muted-foreground">
          Bu mekânın menüsü yalnızca Türkçe. Yeni bir dil platform tarafından açılır; açıldığında
          çevirileri buradan girebilirsiniz.
        </p>
      </>
    );
  }

  const search = await searchParams;
  const requested = one(search.dil);
  const locale: TargetLocale =
    locales.find((candidate) => candidate === requested) ?? (locales[0] as TargetLocale);
  const show = one(search.goster) === "tumu" ? "all" : "missing";
  const kindParam = one(search.tur);
  const kind: TranslationKind | null = isTranslationKind(kindParam) ? kindParam : null;
  const page = Number.parseInt(one(search.sayfa) ?? "1", 10) || 1;

  const view = await translationsView(venue.id, venue.slug, { locale, show, kind, page });
  const localeName = LOCALE_NAMES[locale] ?? locale;
  const base = `/panel/${venue.slug}/ceviriler`;
  const href = (changes: Record<string, string | null>) => {
    const query = new URLSearchParams();
    const merged = {
      dil: locale,
      goster: show === "all" ? "tumu" : null,
      tur: kind,
      sayfa: null,
      ...changes,
    };
    for (const [key, value] of Object.entries(merged)) if (value) query.set(key, value);
    return `${base}?${query.toString()}` as never;
  };

  const rows: TranslationRow[] = view.entries.map((entry) => ({
    name: inputName(entry),
    heading: `${KIND_LABELS[entry.kind]} · ${entry.owner}`,
    context: entry.context,
    fieldLabel: FIELD_LABELS[entry.field] ?? entry.field,
    source: entry.text.tr,
    value: entry.text[locale] ?? "",
    max: entry.max,
    multiline: entry.multiline,
    long: entry.field === "bodyMd",
  }));
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-sm ${
      active
        ? "border-foreground bg-foreground text-background"
        : "border-control-border bg-surface text-foreground hover:border-foreground"
    }`;

  return (
    <>
      {header}

      <nav aria-label="Diller" className="mt-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {view.progress.map((entry) => {
            const ratio = entry.total === 0 ? 1 : entry.done / entry.total;
            const current = entry.locale === locale;
            return (
              <li key={entry.locale}>
                <Link
                  href={href({ dil: entry.locale, tur: null, goster: null })}
                  aria-current={current ? "page" : undefined}
                  className={`flex flex-col gap-2 rounded-lg border bg-surface p-4 ${
                    current ? "border-foreground" : "border-border hover:border-foreground"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{LOCALE_NAMES[entry.locale]}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {formatPercent(Math.floor(ratio * 100), 0)}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="block h-1.5 overflow-hidden rounded-full bg-surface-muted"
                  >
                    <span
                      className="block h-full origin-left rounded-full bg-primary"
                      style={{ transform: `scaleX(${String(ratio)})` }}
                    />
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatNumber(entry.done)} / {formatNumber(entry.total)} alan çevrildi
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Gösterilen alanlar">
          <Link
            href={href({ goster: null })}
            aria-current={show === "missing" ? "true" : undefined}
            className={chip(show === "missing")}
          >
            Eksikler
          </Link>
          <Link
            href={href({ goster: "tumu" })}
            aria-current={show === "all" ? "true" : undefined}
            className={chip(show === "all")}
          >
            Tümü
          </Link>
        </div>
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Kayıt türü"
        >
          <Link
            href={href({ tur: null })}
            aria-current={kind === null ? "true" : undefined}
            className={`${chip(kind === null)} shrink-0`}
          >
            Tüm kayıtlar
          </Link>
          {TRANSLATION_KINDS.map((candidate) => (
            <Link
              key={candidate}
              href={href({ tur: candidate })}
              aria-current={kind === candidate ? "true" : undefined}
              className={`${chip(kind === candidate)} shrink-0`}
            >
              {KIND_LABELS[candidate]}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {show === "missing"
            ? `${localeName} çevirisi eksik ${formatNumber(view.count)} alan.`
            : `${formatNumber(view.count)} alan.`}{" "}
          {RTL_LOCALES.includes(locale)
            ? "Arapça alanlar ziyaretçinin göreceği gibi sağdan sola yazılır."
            : null}
        </p>
        <a
          href={`/m/${venue.slug}${localeHomePath(record, locale)}`}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline-offset-4 hover:underline"
        >
          {localeName} menüyü aç
          <span className="sr-only">(yeni sekmede açılır)</span>
        </a>
      </div>

      <div className="mt-4">
        <TranslationsForm
          key={`${locale}:${show}:${kind ?? ""}:${String(view.page)}`}
          venueId={venue.id}
          locale={locale}
          localeName={localeName}
          rtl={RTL_LOCALES.includes(locale)}
          rows={rows}
          empty={
            show === "missing"
              ? `Eksik çeviri yok; ${localeName} menü tamam.`
              : "Bu türde çevrilecek alan yok."
          }
        />
      </div>

      {view.pages > 1 ? (
        <nav aria-label="Sayfalar" className="mt-6 flex items-center justify-between gap-3">
          {view.page > 1 ? (
            <Link
              href={href({ sayfa: String(view.page - 1) })}
              className={buttonClass("secondary")}
            >
              Önceki
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted-foreground">
            Sayfa {formatNumber(view.page)} / {formatNumber(view.pages)}
          </span>
          {view.page < view.pages ? (
            <Link
              href={href({ sayfa: String(view.page + 1) })}
              className={buttonClass("secondary")}
            >
              Sonraki
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </>
  );
}
