import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { ExplorePage } from "@/platform/theme/base/explore";
import { venuePageMetadata } from "@/server/menu/venue-page";
import { getVenueView } from "@/server/menu/venue-view";
import { dubleExploreSlots } from "@/themes/duble/page-slots";

/**
 * Duble's Keşfet (SCR-002, D-10): the venue's stories, rendered on the server.
 */
type Params = { params: Promise<{ mekan: string; dil: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { mekan, dil } = await params;
  return venuePageMetadata("duble", mekan, dil, "kesfet");
}

export default async function DubleExplorePage({ params }: Params) {
  const { mekan, dil } = await params;
  if (!isVenueRoute("duble", mekan, dil)) notFound();
  const view = await getVenueView(mekan, dil as Locale);
  if (!view) notFound();
  return <ExplorePage venue={view} slots={dubleExploreSlots} layout="dergi" />;
}
