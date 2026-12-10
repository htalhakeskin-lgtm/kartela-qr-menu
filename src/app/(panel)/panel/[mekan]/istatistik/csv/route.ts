import { notFound } from "next/navigation";
import type { NextRequest } from "next/server";

import { can } from "@/config/permissions";
import { requirePanelVenue } from "@/server/panel/session";
import { parseRange, scansCsv } from "@/server/panel/stats";

/** The scans of a range as CSV (SCR-116): counts per day, hour and QR; nothing about visitors. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mekan: string }> },
) {
  const { mekan } = await params;
  const { venue } = await requirePanelVenue(mekan);
  if (!can(venue.role, "stats.view")) notFound();
  const days = parseRange(request.nextUrl.searchParams.get("aralik"));
  const { range, csv } = await scansCsv(venue, days);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="okutmalar-${venue.slug}-${range.from}-${range.to}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
