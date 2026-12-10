import { notFound } from "next/navigation";
import type { NextRequest } from "next/server";

import { can } from "@/config/permissions";
import { qrSvgFile } from "@/lib/qr";
import { listContexts, withVenue } from "@/server/db/tenant";
import { contextUrl } from "@/server/panel/contexts";
import { requirePanelVenue } from "@/server/panel/session";

/**
 * One QR as an SVG file (SCR-114, REQ-028): `?b=M12` for a context, none for the venue's home.
 * A file download for a signed-in member who may edit contexts; anything else answers 404.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mekan: string }> },
) {
  const { mekan } = await params;
  const { venue } = await requirePanelVenue(mekan);
  if (!can(venue.role, "contexts.edit")) notFound();
  const code = request.nextUrl.searchParams.get("b");
  if (code !== null) {
    const known = await withVenue(venue.id, (tx) => listContexts(tx));
    if (!known.some((context) => context.code === code)) notFound();
  }
  const name = code ? `qr-${venue.slug}-${code}.svg` : `qr-${venue.slug}.svg`;
  return new Response(qrSvgFile(contextUrl(venue.slug, code)), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
