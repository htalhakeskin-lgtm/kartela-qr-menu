import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { uiText } from "@/platform/i18n/ui";
import { getVenue, isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { PrintedList } from "@/platform/theme/base/printed-list";
import { getFullVenueView } from "@/server/menu/venue-view";

/**
 * Peksimet's table list (SCR-011, REQ-029, D-32): every published product from the menu's own data
 * (BR-YSL-003), with allergens and energy on A5. Static like the menu (ADR-0005); the date is filled in the browser.
 * Public but never indexed (robots and X-Robots-Tag in src/platform).
 */
type Params = { params: Promise<{ mekan: string; dil: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { mekan, dil } = await params;
  const venue = getVenue(mekan);
  return {
    title: `${uiText(dil as Locale).tableList} · ${venue?.name ?? ""}`,
    robots: { index: false, follow: false },
  };
}

export default async function PeksimetTableListPage({ params }: Params) {
  const { mekan, dil } = await params;
  if (!getVenue(mekan) || !isVenueRoute("peksimet", mekan, dil)) notFound();
  const view = await getFullVenueView(mekan, dil as Locale);
  if (!view) notFound();
  return <PrintedList venue={view} kind="table" />;
}
