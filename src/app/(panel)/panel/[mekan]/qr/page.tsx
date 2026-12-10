import type { Metadata } from "next";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass, PanelCard } from "@/components/panel/ui";
import { QrCode } from "@/components/qr-code";
import { PRINT_LINK_TTL_MINUTES } from "@/config/limits";
import { formatNumber } from "@/lib/format";
import { CONTEXT_KINDS } from "@/platform/menu/vocabulary";
import { CONTEXT_KIND_LABELS, contextsView, RANGE_MAX } from "@/server/panel/contexts";
import { requireVenuePage } from "@/server/panel/session";

import { AddContextForm, EditContextForm, type KindOption, RangeForm } from "./context-forms";

export const metadata: Metadata = { title: "QR ve bağlamlar" };

const KINDS: KindOption[] = CONTEXT_KINDS.map((kind) => [kind, CONTEXT_KIND_LABELS[kind]]);
const kindLabel = (kind: string) => (CONTEXT_KIND_LABELS as Record<string, string>)[kind] ?? kind;

/** SCR-114 (D-31): the venue's QR, the printable cards, and tables / rooms / sunbeds / zones. */
export default async function QrPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "contexts.edit");
  if (!allowed) return <NoPermission title="QR ve bağlamlar" />;
  const view = await contextsView(venue.id, venue.slug);
  const download = (code: string | null) =>
    `/panel/${venue.slug}/qr/indir${code ? `?b=${encodeURIComponent(code)}` : ""}`;

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">QR ve bağlamlar</h1>
        <p className="mt-1 text-muted-foreground">
          Her masa, oda, şezlong ya da bölge kendi QR&apos;ını taşır; okutulduğunda menü o yeri
          bilir. Kartlar mekânın kendi görünümünde, A6 olarak yazdırılır.
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
        <PanelCard id="genel" title="Mekânın QR'ı">
          <div className="flex items-center gap-4">
            <QrCode
              value={view.venueUrl}
              label={`Menü: ${view.venueUrl}`}
              className="size-28 shrink-0 text-foreground"
            />
            <div className="flex min-w-0 flex-col gap-2">
              <p className="text-sm break-all text-muted-foreground">{view.venueUrl}</p>
              <a href={download(null)} download className={buttonClass("secondary")}>
                SVG indir
              </a>
            </div>
          </div>
        </PanelCard>
        <PanelCard
          id="yazdir"
          title="Baskılar"
          description="Mekânın kendi görünümünde; tarayıcının yazdır penceresinden kâğıda ya da PDF'e."
        >
          <ul className="divide-y divide-border">
            <li className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">QR kartları</p>
                <p className="text-sm text-muted-foreground">
                  Mekânın QR&apos;ı ve her bağlam için bir kart; A4&apos;e dört A6. Bağlantı{" "}
                  {formatNumber(PRINT_LINK_TTL_MINUTES)} dakika geçerli.
                </p>
              </div>
              <a
                href={view.printUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("primary", "w-full shrink-0 sm:w-auto")}
              >
                Kartları aç ({formatNumber(view.contexts.length + 1)} kart)
                <span className="sr-only">(yeni sekmede açılır)</span>
              </a>
            </li>
            {[
              {
                url: view.doorListUrl,
                title: "Kapı önü fiyat listesi",
                note: "A4, iki sütun; bütün ürünler ve fiyatlar, KDV ve servis ücreti notu.",
                cta: "Kapı listesini aç",
              },
              {
                url: view.tableListUrl,
                title: "Masa listesi",
                note: "A5; isteyen misafire verilir. Fiyatların yanında alerjen ve enerji.",
                cta: "Masa listesini aç",
              },
            ].map((print) => (
              <li
                key={print.url}
                className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{print.title}</p>
                  <p className="text-sm text-muted-foreground">{print.note}</p>
                </div>
                <a
                  href={print.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("secondary", "w-full shrink-0 sm:w-auto")}
                >
                  {print.cta}
                  <span className="sr-only">(yeni sekmede açılır)</span>
                </a>
              </li>
            ))}
          </ul>
        </PanelCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <PanelCard id="ekle" title="Tek tek ekle">
          <AddContextForm venueId={venue.id} kinds={KINDS} />
        </PanelCard>
        <PanelCard
          id="aralik"
          title="Numaralı aralık ekle"
          description={`Masa 1'den 20'ye gibi; tek seferde en çok ${String(RANGE_MAX)} kayıt.`}
        >
          <RangeForm venueId={venue.id} kinds={KINDS} />
        </PanelCard>
      </div>

      <section aria-labelledby="liste" className="mt-8">
        <h2 id="liste" className="text-base font-semibold">
          Bağlamlar ({formatNumber(view.contexts.length)})
        </h2>
        {view.contexts.length === 0 ? (
          <p className="mt-3 text-muted-foreground">
            Henüz bağlam yok. Tek QR yeterliyse mekânın QR&apos;ını kullanın.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {view.contexts.map((context) => (
              <li key={context.id} className="px-4 py-3">
                <details>
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium break-words">
                        {kindLabel(context.kind)} {context.name}
                        {context.zone ? ` · ${context.zone}` : ""}
                      </span>
                      <span className="font-mono text-sm text-muted-foreground">
                        {context.code}
                      </span>
                    </span>
                    <span className="text-sm text-muted-foreground">Düzenle</span>
                  </summary>
                  <div className="mt-3 flex flex-col gap-4 border-t border-border pt-4">
                    <div className="flex items-center gap-4">
                      <QrCode
                        value={context.url}
                        label={`${kindLabel(context.kind)} ${context.name}: ${context.url}`}
                        className="size-24 shrink-0 text-foreground"
                      />
                      <div className="flex min-w-0 flex-col gap-2">
                        <p className="text-sm break-all text-muted-foreground">{context.url}</p>
                        <a
                          href={download(context.code)}
                          download
                          className={buttonClass("secondary")}
                        >
                          SVG indir
                        </a>
                      </div>
                    </div>
                    <EditContextForm venueId={venue.id} context={context} kinds={KINDS} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
