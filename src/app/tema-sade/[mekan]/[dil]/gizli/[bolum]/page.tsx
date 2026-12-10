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
import { SadeQuickMenu } from "@/themes/sade/client";
import { SadeSecretGate } from "@/themes/sade/secret";

/**
 * Sade's password menu (SCR-006; REQ-033, BR-GZL-001, K-60): rendered per request. Without the
 * session cookie the gate; with it the menu in Sade. Never indexed, cached or referred.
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
  if (!isVenueRoute("sade", mekan, dil) || !isMenuSlug(bolum)) notFound();
  const state = await secretMenuState(mekan, bolum);
  if (state === "missing") notFound();
  const full = await getFullVenueView(mekan, dil as Locale);
  if (!full) notFound();

  if (state === "open") {
    const view = secretMenuView(full, bolum);
    if (!view) notFound();
    return (
      <SadeQuickMenu venue={view} look={getVenue(mekan)?.look} lead={<BackToMenu venue={view} />} />
    );
  }

  const view = publicVenueView(full);
  const menu = view.menus.find((entry) => entry.slug === bolum);
  if (!menu) notFound();
  return (
    <SadeSecretGate
      venue={view}
      menu={menu}
      hint={view.mode === "demo" ? demoPasswordHint(mekan, bolum) : null}
      unlock={unlockSecretMenuAction}
    />
  );
}

export default function SadeSecretMenuPage(props: Params) {
  return (
    <Suspense fallback={null}>
      <SecretMenu {...props} />
    </Suspense>
  );
}
