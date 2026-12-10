import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { DEFAULT_PRICE_ROUNDING } from "@/config/limits";
import { formatDateTime, formatNumber } from "@/lib/format";
import { PRICE_ROUNDINGS } from "@/platform/menu/bulk-price";
import { BATCH_KIND_LABELS, pricesView, ROUNDING_LABELS } from "@/server/panel/prices";
import { requireVenuePage } from "@/server/panel/session";

import { BulkForm, type SectionOption } from "./bulk-form";

export const metadata: Metadata = { title: "Fiyatlar" };

/** SCR-113 (D-30): the bulk price wizard, then the price history (newest first). */
export default async function PricesPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "prices.edit");
  if (!allowed) return <NoPermission title="Fiyatlar" />;
  const { sections, batches } = await pricesView(venue.id);
  const base = `/panel/${venue.slug}/fiyatlar`;
  // Sub-sections right under their parent, in the menu's order.
  const ordered = sections
    .filter((section) => section.parentId === null)
    .flatMap((parent) => [parent, ...sections.filter((section) => section.parentId === parent.id)]);
  const options: SectionOption[] = ordered.map((section) => ({
    id: section.id,
    name: section.name.tr,
    menu: section.menuName.tr,
    child: section.parentId !== null,
    lineCount: section.lineCount,
  }));

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Fiyatlar</h1>
        <p className="mt-1 text-muted-foreground">
          Seçtiğiniz bölümlerdeki fiyatları yüzde ya da tutarla birlikte değiştirin. Uygulamadan
          önce her fiyatın eskisi ve yenisi gösterilir; toplu değişiklik geçmişten geri alınabilir.
        </p>
      </header>

      <div className="mt-6">
        <PanelCard id="toplu" title="Toplu fiyat">
          {options.length === 0 ? (
            <p className="text-muted-foreground">Önce bir menüye bölüm ve ürün ekleyin.</p>
          ) : (
            <BulkForm
              venueId={venue.id}
              base={base}
              sections={options}
              roundings={PRICE_ROUNDINGS.map((key) => [key, ROUNDING_LABELS[key]])}
              defaultRounding={DEFAULT_PRICE_ROUNDING}
            />
          )}
        </PanelCard>
      </div>

      <section aria-labelledby="gecmis" className="mt-8">
        <h2 id="gecmis" className="text-base font-semibold">
          Fiyat geçmişi
        </h2>
        {batches.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Henüz fiyat değişikliği yok.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {batches.map((batch) => (
              <li key={batch.id}>
                <Link
                  href={`${base}/${batch.id}` as never}
                  className="flex flex-col gap-1 px-4 py-3 hover:bg-surface-muted md:flex-row md:items-baseline md:justify-between md:gap-4"
                >
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium">
                      {BATCH_KIND_LABELS[batch.kind] ?? batch.kind}
                      {batch.summary ? ` · ${batch.summary}` : ""}
                      {batch.revertedAt ? " · geri alındı" : ""}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {batch.actor} · {formatDateTime(batch.createdAt)}
                    </span>
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {formatNumber(batch.changeCount)} fiyat
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
