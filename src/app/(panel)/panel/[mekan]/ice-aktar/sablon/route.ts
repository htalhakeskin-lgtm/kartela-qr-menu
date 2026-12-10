import { notFound } from "next/navigation";

import { can } from "@/config/permissions";
import { importTemplateCsv } from "@/server/panel/import-rows";
import { requirePanelVenue } from "@/server/panel/session";

/** The import template (SCR-115, REQ-030): a CSV Excel opens as a sheet (UTF-8 BOM, `;`). */
export async function GET(_: Request, { params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue } = await requirePanelVenue(mekan);
  if (!can(venue.role, "content.edit")) notFound();
  return new Response(importTemplateCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kartela-urunler-sablon.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
