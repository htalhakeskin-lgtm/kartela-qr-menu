import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { uiText } from "@/platform/i18n/ui";
import { publicVenueView, secretMenuView } from "@/platform/menu/view";
import { getVenue, isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { BackToMenu } from "@/platform/theme/base/secret-gate";
import { demoPasswordHint, isMenuSlug, secretMenuState } from "@/server/menu/secret";
import { unlockSecretMenuAction } from "@/server/menu/secret-actions";
import { getFullVenueView } from "@/server/menu/venue-view";
import { RakimQuickMenu } from "@/themes/rakim/client";
import { RakimSecretGate } from "@/themes/rakim/secret";

/**
 * Rakım's password menu (SCR-006; REQ-033, BR-GZL-001, K-60): rendered per request. Without the
 * session cookie the gate; with it the menu in Rakım's ledger. Never indexed, cached or referred.
 */
type Params = { params: Promise<{ mekan: string; dil: string; bolum: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { mekan } = await params;
  return {
    title: `${uiText("tr").secret.locked} · ${getVenue(mekan)?.name ?? ""}`,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

async function SecretMenu({ params }: Params) {
  const { mekan, dil, bolum } = await params;
  if (!isVenueRoute("rakim", mekan, dil) || !isMenuSlug(bolum)) notFound();
  const state = await secretMenuState(mekan, bolum);
  if (state === "missing") notFound();
  const full = await getFullVenueView(mekan, dil as Locale);
  if (!full) notFound();

  if (state === "open") {
    const view = secretMenuView(full, bolum);
    if (!view) notFound();
    return <RakimQuickMenu venue={view} lead={<BackToMenu venue={view} />} />;
  }

  const view = publicVenueView(full);
  const menu = view.menus.find((entry) => entry.slug === bolum);
  if (!menu) notFound();
  return (
    <RakimSecretGate
      venue={view}
      menu={menu}
      hint={view.mode === "demo" ? demoPasswordHint(mekan, bolum) : null}
      unlock={unlockSecretMenuAction}
    />
  );
}

export default function RakimSecretMenuPage(props: Params) {
  return (
    <Suspense fallback={null}>
      <SecretMenu {...props} />
    </Suspense>
  );
}
