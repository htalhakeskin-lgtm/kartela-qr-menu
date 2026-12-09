import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass } from "@/components/panel/ui";
import { formatMoney } from "@/lib/format";
import { itemsView, KIND_LABELS, STATUS_LABELS } from "@/server/panel/items";
import { requireVenuePage } from "@/server/panel/session";

export const metadata: Metadata = { title: "Ürünler" };

/**
 * SCR-105: products as cards (phone) / rows, with search and filters in the address (13 §5):
 * ?q= search, ?bolum= section, ?durum= status, ?eksik=1 missing ingredients or energy (BR-YSL-005).
 */
const GAP_WORDS = { ingredients: "bileşen", energy: "enerji" } as Record<string, string>;

export default async function ItemsPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Ürünler" />;
  const query = await searchParams;
  const one = (key: string) => (typeof query[key] === "string" ? query[key] : undefined);
  const filters = {
    q: one("q"),
    bolum: one("bolum"),
    durum: one("durum"),
    eksik: one("eksik") === "1",
  };
  const view = await itemsView(venue.id, filters);
  const base = `/panel/${venue.slug}/urunler`;
  const filtered = Boolean(filters.q || filters.bolum || filters.durum || filters.eksik);

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ürünler</h1>
          <p className="mt-1 text-muted-foreground">
            {String(view.items.length)} / {String(view.total)} ürün
          </p>
        </div>
        <Link href={`${base}/yeni` as never} className={buttonClass("primary")}>
          Yeni ürün
        </Link>
      </header>

      <form
        method="get"
        action={base}
        className="mt-6 grid gap-3 sm:grid-cols-[1fr_12rem_10rem_auto] sm:items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ara" className="text-sm font-medium">
            Ara
          </label>
          <input
            id="ara"
            type="search"
            name="q"
            defaultValue={filters.q}
            className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bolum" className="text-sm font-medium">
            Bölüm
          </label>
          <select
            id="bolum"
            name="bolum"
            defaultValue={filters.bolum ?? ""}
            className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
          >
            <option value="">Tümü</option>
            {view.sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.menuName} · {section.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="durum" className="text-sm font-medium">
            Durum
          </label>
          <select
            id="durum"
            name="durum"
            defaultValue={filters.durum ?? ""}
            className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
          >
            <option value="">Tümü</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="eksik"
              value="1"
              defaultChecked={filters.eksik}
              className="size-5 accent-primary"
            />
            Eksik bilgi
          </label>
          <button type="submit" className={buttonClass("secondary")}>
            Süz
          </button>
        </div>
      </form>

      {view.items.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-control-border bg-surface p-6">
          <p className="text-muted-foreground">
            {filtered ? "Bu süzgeçle ürün yok." : "Henüz ürün yok. İlk ürünü ekleyin."}
          </p>
          {filtered ? (
            <Link href={base as never} className={buttonClass("secondary", "mt-3")}>
              Süzgeçleri temizle
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {view.items.map((item) => (
            <li key={item.id}>
              <Link
                href={`${base}/${item.id}` as never}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface-muted md:px-6"
              >
                <span className="min-w-0">
                  <span className="font-medium">{item.name.tr}</span>
                  <span className="block text-sm text-muted-foreground">
                    {KIND_LABELS[item.kind as keyof typeof KIND_LABELS]} ·{" "}
                    {STATUS_LABELS[item.status as keyof typeof STATUS_LABELS]}
                    {item.sectionIds.length === 0 ? " · bölümsüz" : ""}
                    {item.gaps.length > 0
                      ? ` · eksik: ${item.gaps.map((gap) => GAP_WORDS[gap]).join(", ")}`
                      : ""}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {item.defaultPriceMinor === null
                    ? "—"
                    : formatMoney(item.defaultPriceMinor, { decimals: "auto" })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
