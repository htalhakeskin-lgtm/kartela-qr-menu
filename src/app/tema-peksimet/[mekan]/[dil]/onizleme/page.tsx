import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getVenue, isVenueRoute } from "@/platform/tenant/registry";
import type { Locale } from "@/platform/tenant/registry-schema";
import { getVenueView } from "@/server/menu/venue-view";
import { PeksimetItemPreview } from "@/themes/peksimet/preview";

/**
 * Peksimet's preview page (D-36; REQ-032, SCR-120, K-59): static like the menu; the panel frames it on
 * its own origin and sends the unsaved product. Never indexed; only the same origin may frame it.
 */
type Params = { params: Promise<{ mekan: string; dil: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { mekan } = await params;
  return {
    title: `Önizleme · ${getVenue(mekan)?.name ?? ""}`,
    robots: { index: false, follow: false },
  };
}

export default async function PeksimetPreviewPage({ params }: Params) {
  const { mekan, dil } = await params;
  if (!getVenue(mekan) || !isVenueRoute("peksimet", mekan, dil)) notFound();
  const view = await getVenueView(mekan, dil as Locale);
  if (!view) notFound();
  return <PeksimetItemPreview venue={view} />;
}
