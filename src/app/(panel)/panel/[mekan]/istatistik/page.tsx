import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass, PanelCard } from "@/components/panel/ui";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { requireVenuePage } from "@/server/panel/session";
import { parseRange, STAT_RANGES, statsView } from "@/server/panel/stats";

import { BarList, Heatmap } from "./charts";

export const metadata: Metadata = { title: "İstatistik" };

/**
 * SCR-116 (D-35; REQ-031, BR-IST-001): cookieless counters over 7, 28 or 70 days — scans by
 * weekday × hour and by QR, the most opened products, page languages and searches that found
 * nothing. Managers and owners (`stats.view`).
 */
const RANGE_LABELS: Record<number, string> = { 7: "7 gün", 28: "4 hafta", 70: "10 hafta" };

function Tile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {detail ? <p className="mt-1 text-sm text-muted-foreground">{detail}</p> : null}
    </div>
  );
}

export default async function StatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "stats.view");
  if (!allowed) return <NoPermission title="İstatistik" />;
  const days = parseRange((await searchParams).aralik);
  const view = await statsView(venue, days);
  const base = `/panel/${venue.slug}/istatistik`;
  const unused = view.contexts.filter((context) => context.key !== "" && context.count === 0);

  return (
    <>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">İstatistik</h1>
          <p className="mt-1 text-muted-foreground">
            {formatDate(`${view.range.from}T12:00:00Z`)} –{" "}
            {formatDate(`${view.range.to}T12:00:00Z`)}
            {" · "}çerezsiz, yalnızca toplam sayılar
          </p>
        </div>
        <nav aria-label="Tarih aralığı" className="flex gap-2">
          {STAT_RANGES.map((range) => (
            <Link
              key={range}
              href={`${base}?aralik=${String(range)}` as never}
              aria-current={range === days ? "page" : undefined}
              className={buttonClass(
                range === days ? "primary" : "secondary",
                "flex-1 sm:flex-none",
              )}
            >
              {RANGE_LABELS[range]}
            </Link>
          ))}
        </nav>
      </header>

      <section aria-label="Özet" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Okutma" value={formatNumber(view.total)} />
        <Tile label="Günlük ortalama" value={formatNumber(view.dailyAverage, 0)} />
        <Tile
          label="En yoğun saat"
          value={
            view.busiestHour === null ? "—" : `${String(view.busiestHour).padStart(2, "0")}:00`
          }
          detail="Haftanın bütün günleri"
        />
        <Tile
          label="En yoğun gün"
          value={view.busiestDay ? formatDate(`${view.busiestDay.day}T12:00:00Z`, "short") : "—"}
          detail={view.busiestDay ? `${formatNumber(view.busiestDay.count)} okutma` : undefined}
        />
      </section>

      {view.total === 0 ? (
        <p className="mt-8 rounded-lg border border-border bg-surface px-4 py-6 text-center text-muted-foreground">
          Bu aralıkta henüz okutma yok. Menü QR&apos;la açıldıkça sayılar burada görünür.
        </p>
      ) : (
        <>
          <div className="mt-6">
            <PanelCard
              id="isi-haritasi"
              title="Gün ve saate göre okutma"
              description="Koyu kutular en yoğun saatler; kutunun üstüne gelince sayı görünür."
            >
              <Heatmap
                hours={view.heatmap.hours}
                rows={view.heatmap.rows}
                max={view.heatmap.max}
                caption="Haftanın günü ve saate göre okutma sayısı"
              />
            </PanelCard>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PanelCard
              id="qr"
              title="QR'a göre"
              description={
                unused.length > 0
                  ? `${formatNumber(unused.length)} QR bu aralıkta hiç okutulmadı; yeri ya da kartı gözden geçirin.`
                  : "Her QR en az bir kez okutuldu."
              }
            >
              <BarList
                rows={view.contexts.map((context) => ({
                  key: context.key || "mekan",
                  label: context.label,
                  detail: context.zone,
                  count: context.count,
                }))}
                empty="Bağlam yok."
                zeroLabel="Hiç okutulmadı"
              />
            </PanelCard>
            <PanelCard id="urunler" title="En çok açılan ürünler">
              <BarList
                rows={view.items.map((item) => ({
                  key: item.id,
                  label: item.name,
                  count: item.count,
                }))}
                empty="Bu aralıkta ürün açılmadı."
              />
            </PanelCard>
            <PanelCard id="diller" title="Sayfa dili">
              <BarList
                rows={view.locales.map((row) => ({
                  key: row.locale,
                  label: row.label,
                  count: row.count,
                  value: formatPercent(row.share * 100, 0),
                }))}
                empty="Dil bilgisi yok."
              />
            </PanelCard>
            <PanelCard
              id="aramalar"
              title="Sonuçsuz aramalar"
              description="Misafirin aradığı ama menüde bulamadığı sözcükler."
            >
              <BarList
                rows={view.misses.map((miss) => ({
                  key: miss.term,
                  label: miss.term,
                  count: miss.count,
                }))}
                empty="Bu aralıkta sonuçsuz arama yok."
              />
            </PanelCard>
          </div>
        </>
      )}

      <div className="mt-8">
        <a
          href={`${base}/csv?aralik=${String(days)}`}
          download
          className={buttonClass("secondary", "w-full sm:w-auto")}
        >
          Okutmaları indir (CSV)
        </a>
      </div>
    </>
  );
}
