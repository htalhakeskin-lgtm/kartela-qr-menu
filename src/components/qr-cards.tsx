import type { ReactNode } from "react";

import type { UiText } from "@/platform/i18n/ui";

import { QrCode } from "./qr-code";

/**
 * The printable QR cards (SCR-012, REQ-028) in the venue's theme: the theme's type and colours
 * frame each card, the code itself is always black on white (scanners need the contrast). A6
 * cards, four to an A4 sheet; base.css lays them out for print with cutting lines.
 */
export type QrCardData = {
  key: string;
  url: string;
  kind: keyof UiText["contextKinds"] | null;
  name: string | null;
  zone: string | null;
};

export function QrCards({
  venueName,
  host,
  cards,
  ui,
  toolbar,
}: {
  venueName: string;
  host: string;
  cards: QrCardData[];
  ui: UiText;
  /** Screen-only controls above the sheet (the print button); hidden on paper. */
  toolbar: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-surface px-4 py-6 text-foreground">
      <div className="kt-screen-only mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">{venueName} · QR</h1>
        {toolbar}
      </div>
      <div className="kt-qr-sheet mx-auto max-w-5xl">
        {cards.map((card) => {
          const place = card.kind ? `${ui.contextKinds[card.kind]} ${card.name ?? ""}` : null;
          return (
            <div key={card.key} className="kt-qr-card bg-background">
              <p className="text-lg font-semibold tracking-tight break-words">{venueName}</p>
              <div className="flex flex-col items-center gap-3">
                <QrCode
                  value={card.url}
                  label={place ? `${place}: ${card.url}` : card.url}
                  className="kt-qr-code text-black"
                />
                <p className="text-sm text-muted-foreground">{ui.scanForMenu}</p>
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  {place ? (
                    <p className="text-2xl font-semibold tracking-tight break-words">{place}</p>
                  ) : null}
                  {card.zone ? <p className="text-sm text-muted-foreground">{card.zone}</p> : null}
                </div>
                <p className="shrink-0 text-xs text-muted-foreground">{host}</p>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
