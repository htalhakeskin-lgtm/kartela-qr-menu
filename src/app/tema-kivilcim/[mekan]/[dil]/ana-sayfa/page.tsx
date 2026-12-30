import "@/themes/kivilcim/home.css";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/common/safe-html";
import { jsonLd } from "@/lib/seo";
import { venueJsonLd } from "@/platform/routes/venue-seo";
import { getVenue, isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { homeMetadata } from "@/platform/theme/home/content";
import { venuePageMetadata } from "@/server/menu/venue-page";
import { getVenueView } from "@/server/menu/venue-view";
import { KivilcimHome } from "@/themes/kivilcim/home";

import home from "../../../../../../content/mekanlar/kivilcim/ana-sayfa";

/**
 * The business home page (SCR-020, K-68): "/" on the venue's domain; the menu is at /menu and the
 * printed codes keep opening it. Static like the menu (ADR-0005); prices come from the same view.
 */
type Params = { params: Promise<{ mekan: string; dil: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { mekan, dil } = await params;
  return venuePageMetadata("kivilcim", mekan, dil, "ana", homeMetadata(home, dil));
}

export default async function KivilcimHomePage({ params }: Params) {
  const { mekan, dil } = await params;
  const venue = getVenue(mekan);
  if (!venue?.home || !isVenueRoute("kivilcim", mekan, dil)) notFound();
  const view = await getVenueView(mekan, dil as Locale);
  if (!view) notFound();
  return (
    <>
      <JsonLd json={jsonLd(venueJsonLd(view, venue, "ana"))} />
      <KivilcimHome venue={view} photos={home.photos} />
    </>
  );
}
