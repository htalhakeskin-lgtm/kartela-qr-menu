import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { buttonClass, PanelCard } from "@/components/panel/ui";
import { can } from "@/config/permissions";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { type Dashboard, venueDashboard } from "@/server/panel/dashboard";
import { requirePanelVenue } from "@/server/panel/session";
import { todayStats } from "@/server/panel/stats";

export const metadata: Metadata = { title: "Pano" };

/**
 * SCR-102 dashboard (plan §12: "Bugün" first): the open menu, sold-out products, missing product
 * information and — for members who may see statistics (D-35) — today's scans by hour and the
 * searches that found nothing.
 */
const GAP_LABELS = { ingredients: "bileşen", energy: "enerji" } as const;
const LIST_LIMIT = 8;

function Stat({
  label,
  value,
  detail,
  wide = false,
}: {
  label: string;
  value: string;
  detail: string;
  /** Spans both columns of the phone grid. */
  wide?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface p-4 md:p-5 ${wide ? "col-span-2 sm:col-span-1" : ""}`}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function openDetail(dashboard: Dashboard): { value: string; detail: string } {
  const first = dashboard.open[0];
  if (first) {
    const others = dashboard.open.length - 1;
    return {
      value: first.name,
      detail: [
        first.until ? `Bitiş ${first.until}` : "Saat sınırı yok",
        others > 0 ? `${String(others)} menü daha açık` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }
  const next = dashboard.later[0];
  return next
    ? { value: "Kapalı", detail: `${next.name} · başlangıç ${next.startsAt ?? ""}` }
    : { value: "Kapalı", detail: "Bugün açılacak menü yok" };
}

function More({ count }: { count: number }) {
  if (count <= LIST_LIMIT) return null;
  return (
    <p className="mt-3 text-sm text-muted-foreground">ve {String(count - LIST_LIMIT)} ürün daha</p>
  );
}

type Today = Awaited<ReturnType<typeof todayStats>>;

/** Today's scans per hour, 08–23: one series of thin columns; the current hour is marked. */
function HourStrip({ today }: { today: Today }) {
  const max = Math.max(1, ...today.hours.map((entry) => entry.count));
  return (
    <div>
      <ol
        className="flex h-20 items-end gap-0.5 border-b border-border"
        aria-label="Bugün saate göre okutma"
      >
        {today.hours.map((entry) => {
          const future = entry.hour > today.currentHour;
          const label = `${String(entry.hour).padStart(2, "0")}:00: ${future ? "henüz gelmedi" : `${formatNumber(entry.count)} okutma`}`;
          return (
            <li key={entry.hour} className="flex h-full flex-1 items-end" title={label}>
              <span className="sr-only">{label}</span>
              <span
                aria-hidden="true"
                className={`w-full rounded-t-[4px] ${entry.hour === today.currentHour ? "bg-foreground" : "bg-primary"}`}
                style={{
                  height:
                    entry.count > 0
                      ? `${String(Math.max(6, (entry.count / max) * 100))}%`
                      : future
                        ? "0"
                        : "2px",
                }}
              />
            </li>
          );
        })}
      </ol>
      <div
        className="mt-1 grid grid-cols-16 gap-0.5 text-xs text-muted-foreground"
        aria-hidden="true"
      >
        {today.hours.map((entry) => (
          <span key={entry.hour} className="text-center tabular-nums">
            {entry.hour % 4 === 0 ? String(entry.hour).padStart(2, "0") : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export default async function VenueDashboardPage({
  params,
}: {
  params: Promise<{ mekan: string }>;
}) {
  const { mekan } = await params;
  const { venue } = await requirePanelVenue(mekan);
  const now = new Date();
  const dashboard = await venueDashboard(venue.slug, now);
  if (!dashboard) notFound();

  const today = can(venue.role, "stats.view") ? await todayStats(venue, now) : null;

  const open = openDetail(dashboard);
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Pano</h1>
        <p className="mt-1 text-muted-foreground">Bugün · {formatDate(now, "withWeekday")}</p>
      </header>

      <section
        aria-label="Bugünün özeti"
        className={`mt-6 grid grid-cols-2 gap-3 ${today ? "lg:grid-cols-4" : "sm:grid-cols-3"}`}
      >
        <Stat label="Şu an açık menü" value={open.value} detail={open.detail} wide />
        <Stat
          label="Tükenen ürün"
          value={String(dashboard.soldOut.length)}
          detail={
            dashboard.soldOut.length === 0
              ? "Bütün ürünler serviste"
              : "Gün sonunda kendiliğinden servise döner"
          }
        />
        <Stat
          label="Eksik ürün bilgisi"
          value={String(dashboard.gaps.length)}
          detail={`${String(dashboard.itemCount)} ürün içinde`}
        />
        {today ? (
          <Stat
            label="Bugün okutma"
            value={formatNumber(today.total)}
            detail={`Dün: ${formatNumber(today.yesterday)}`}
            wide
          />
        ) : null}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <PanelCard
          id="tukenenler"
          title="Tükenenler"
          description="Ziyaretçi menüsünde soluk görünür ve sona dizilir."
        >
          {can(venue.role, "availability.edit") ? (
            <Link
              href={`/panel/${venue.slug}/musaitlik` as never}
              className={buttonClass("secondary", "mb-3")}
            >
              Müsaitliği aç
            </Link>
          ) : null}
          {dashboard.soldOut.length === 0 ? (
            <p className="text-sm text-muted-foreground">Bugün tükenen ürün yok.</p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {dashboard.soldOut.slice(0, LIST_LIMIT).map((item) => (
                  <li key={item.id} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span className="min-w-0">{item.name}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {item.byCount
                        ? "Günlük adet bitti"
                        : item.until
                          ? `Tekrar serviste: ${formatTime(item.until)}`
                          : "Süresiz"}
                    </span>
                  </li>
                ))}
              </ul>
              <More count={dashboard.soldOut.length} />
            </>
          )}
        </PanelCard>

        <PanelCard
          id="eksik-bilgi"
          title="Eksik ürün bilgisi"
          description="Bileşen ya da enerji bilgisi olmayan ürünlerde ziyaretçi “bilgi için personele sorun” görür."
        >
          {dashboard.gaps.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Bütün ürünlerde bileşen ve enerji bilgisi var.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {dashboard.gaps.slice(0, LIST_LIMIT).map((item) => (
                  <li key={item.id} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span className="min-w-0">{item.name}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      Eksik: {item.gaps.map((gap) => GAP_LABELS[gap]).join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
              <More count={dashboard.gaps.length} />
            </>
          )}
        </PanelCard>
      </div>

      {today ? (
        <div className="mt-6">
          <PanelCard
            id="okutmalar"
            title="Bugünkü okutmalar"
            description="Saat saat; koyu sütun şimdiki saat, gelmemiş saatler boş."
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
              <HourStrip today={today} />
              <div>
                <h3 className="text-sm font-medium">Sonuçsuz aramalar</h3>
                {today.misses.length === 0 ? (
                  <p className="mt-1 text-sm text-muted-foreground">Bugün yok.</p>
                ) : (
                  <ul className="mt-1 text-sm">
                    {today.misses.map((miss) => (
                      <li key={miss.term} className="flex justify-between gap-3 py-1">
                        <span className="min-w-0 break-words">{miss.term}</span>
                        <span className="text-muted-foreground tabular-nums">
                          {formatNumber(miss.count)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <Link
              href={`/panel/${venue.slug}/istatistik` as never}
              className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4"
            >
              Bütün istatistikler
            </Link>
          </PanelCard>
        </div>
      ) : null}

      <section aria-labelledby="hizli" className="mt-8">
        <h2 id="hizli" className="text-base font-semibold">
          Ziyaretçinin gördüğü
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={`/m/${venue.slug}/`}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary")}
          >
            Hızlı menü
            <span className="sr-only">(yeni sekmede açılır)</span>
          </a>
          <a
            href={`/m/${venue.slug}/kesfet`}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary")}
          >
            Keşfet
            <span className="sr-only">(yeni sekmede açılır)</span>
          </a>
          <a
            href={`/m/${venue.slug}/bilgi`}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary")}
          >
            Bilgi
            <span className="sr-only">(yeni sekmede açılır)</span>
          </a>
        </div>
      </section>
    </>
  );
}
