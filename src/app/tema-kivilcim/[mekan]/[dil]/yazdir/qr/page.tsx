import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { QrCards } from "@/components/qr-cards";
import { uiText } from "@/platform/i18n/ui";
import { isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { PrintButton } from "@/platform/theme/base/print-button";
import { qrCardsOf } from "@/server/menu/qr-cards";
import { verifyPrintToken } from "@/server/print-link";

/**
 * Kivilcim's QR cards (SCR-012, D-31): opened from the panel with a signed link, rendered per request
 * in the venue's theme; never indexed, cached or referred (headers in src/platform/tenant).
 */
export const metadata: Metadata = {
  title: "QR kartları",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = {
  params: Promise<{ mekan: string; dil: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function Cards({ params, searchParams }: Props) {
  const { mekan, dil } = await params;
  if (!isVenueRoute("kivilcim", mekan, dil)) notFound();
  const token = (await searchParams).imza;
  if (typeof token !== "string" || !verifyPrintToken(mekan, token)) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Bağlantının süresi doldu</h1>
        <p className="mt-2 text-muted-foreground">
          Kartları panelde “QR ve masalar” sayfasından yeniden açın.
        </p>
      </main>
    );
  }
  const data = await qrCardsOf(mekan);
  if (!data) notFound();
  const ui = uiText(dil as Locale);
  return (
    <QrCards
      venueName={data.venueName}
      host={data.host}
      cards={data.cards}
      ui={ui}
      toolbar={<PrintButton label="Yazdır" />}
    />
  );
}

export default function KivilcimQrCardsPage(props: Props) {
  return (
    <Suspense fallback={null}>
      <Cards {...props} />
    </Suspense>
  );
}
