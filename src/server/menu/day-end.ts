import "server-only";

import { eq } from "drizzle-orm";

import { STATS_RETENTION_MONTHS } from "@/config/limits";
import { businessDate } from "@/platform/menu/availability";
import { localTime } from "@/platform/menu/clock";
import { venueMenuContent } from "@/server/content/venue-content";
import { db } from "@/server/db/client";
import { venues } from "@/server/db/schema";
import { clearExpiredSoldOut, extendDailyMenus, pruneStats, withVenue } from "@/server/db/tenant";
import { purgeExpiredRateLimits } from "@/server/rate-limit";

import { refreshForNewDay } from "./cache";

export type DayEndReport = {
  /** Venues whose menu pages were marked for a rebuild. */
  venues: string[];
  /** Sold-out marks whose end had passed, per venue slug. */
  clearedMarks: Record<string, number>;
  /** Daily menu entries written to keep a demo venue's window full, per venue slug (D-40). */
  dailyEntries: Record<string, number>;
};

/** First local day statistics are kept from: the same day, STATS_RETENTION_MONTHS months ago. */
export function retentionStart(now: Date, timeZone: string): string {
  const local = localTime(now, timeZone);
  const start = new Date(Date.UTC(local.year, local.month - 1 - STATS_RETENTION_MONTHS, local.day));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${String(start.getUTCFullYear())}-${pad(start.getUTCMonth() + 1)}-${pad(start.getUTCDate())}`;
}

/**
 * The 04:00 job (P-01, plan §12 "zamanlanmış işler"): for every active venue, clear the sold-out
 * marks that have ended, then mark its menu pages stale so the next visit rebuilds them with the
 * new business day's data (yesterday's daily menu drops out of the HTML). Each venue runs in its
 * own scope (ADR-0004); one venue's failure does not stop the others. It also drops statistics
 * older than P-04 (13 months) and the expired rate-limit windows (their salted IP hashes, K-57).
 * A demo venue's daily menus are refilled from its content file for the coming days (D-40).
 */
export async function runDayEnd(now: Date): Promise<DayEndReport> {
  const active = await db
    .select({ id: venues.id, slug: venues.slug, timezone: venues.timezone, mode: venues.mode })
    .from(venues)
    .where(eq(venues.status, "active"));
  const report: DayEndReport = { venues: [], clearedMarks: {}, dailyEntries: {} };
  for (const venue of active) {
    report.clearedMarks[venue.slug] = await withVenue(venue.id, (tx) =>
      clearExpiredSoldOut(tx, now),
    );
    await withVenue(venue.id, (tx) => pruneStats(tx, retentionStart(now, venue.timezone)));
    const content = venue.mode === "demo" ? venueMenuContent(venue.slug) : null;
    if (content) {
      const today = businessDate(now, venue.timezone);
      report.dailyEntries[venue.slug] = await withVenue(venue.id, (tx) =>
        extendDailyMenus(tx, venue.id, content, today),
      );
    }
    report.venues.push(venue.slug);
  }
  await purgeExpiredRateLimits(now);
  refreshForNewDay(report.venues, ["menu"]);
  return report;
}
