import "server-only";

import { eq } from "drizzle-orm";

import type { ContextKind } from "@/platform/menu/vocabulary";
import { getVenue, localeMenuPath, venueOrigin } from "@/platform/tenant/registry";
import { db } from "@/server/db/client";
import { venues } from "@/server/db/schema";
import { listContexts, withVenue } from "@/server/db/tenant";

/**
 * The QR cards of a venue (SCR-012, REQ-028): one for the venue's home and one per context, each
 * with the address its code carries. Read per request; the page opens only with a signed token.
 */
export type QrCard = {
  key: string;
  url: string;
  kind: ContextKind | null;
  name: string | null;
  zone: string | null;
};

export async function qrCardsOf(
  slug: string,
): Promise<{ venueName: string; host: string; cards: QrCard[] } | null> {
  const record = getVenue(slug);
  if (!record) return null;
  const [venue] = await db
    .select({ id: venues.id, name: venues.name, status: venues.status })
    .from(venues)
    .where(eq(venues.slug, slug))
    .limit(1);
  if (!venue || venue.status !== "active") return null;
  const origin = venueOrigin(record);
  const rows = await withVenue(venue.id, (tx) => listContexts(tx));
  return {
    venueName: venue.name,
    host: new URL(origin).host,
    cards: [
      {
        key: "mekan",
        url: `${origin}${localeMenuPath(record, record.defaultLocale)}`,
        kind: null,
        name: null,
        zone: null,
      },
      ...rows.map((row) => ({
        key: row.id,
        url: `${origin}/?b=${encodeURIComponent(row.code)}`,
        kind: row.kind as ContextKind,
        name: row.name,
        zone: row.zone,
      })),
    ],
  };
}
