import { and, eq, gte } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { MenuContent } from "@/platform/menu/content";
import { venueMenuContent } from "@/server/content/venue-content";
import { extendDailyMenus, withVenue } from "@/server/db/tenant";
import { seedVenueContent } from "@/server/db/tenant/seed-content";
import { dailyMenuEntries } from "@/server/db/tenant/tables";

import { createVenue, removeVenues, type TestVenue } from "../tenant/fixtures";

/**
 * D-40: the seed writes a daily menu's next 14 business dates once; the day-end job refills a demo
 * venue's window from its content file, leaving dates that already have entries untouched.
 * Kepçe's file: Monday–Saturday lists, Sunday closed.
 */
const at = (local: string) => new Date(`${local}:00+03:00`);

describe("extendDailyMenus: keeping a demo venue's daily window full", () => {
  let venue: TestVenue;
  let content: MenuContent;

  const datesFrom = (from: string) =>
    withVenue(venue.id, async (tx) =>
      (
        await tx
          .selectDistinct({ date: dailyMenuEntries.onDate })
          .from(dailyMenuEntries)
          .where(and(eq(dailyMenuEntries.venueId, venue.id), gte(dailyMenuEntries.onDate, from)))
      )
        .map((row) => row.date)
        .sort(),
    );

  beforeAll(async () => {
    venue = await createVenue("tencere");
    content = venueMenuContent("kepce")!;
    // Seeded on Monday 7 December 2026: 14 dates, 7…20 December.
    await seedVenueContent(venue.id, content, { now: at("2026-12-07T10:00") });
  });

  afterAll(async () => {
    await removeVenues([venue.id]);
  });

  it("writes nothing while the window is already full", async () => {
    expect(
      await withVenue(venue.id, (tx) => extendDailyMenus(tx, venue.id, content, "2026-12-07")),
    ).toBe(0);
  });

  it("fills the dates past the seeded window, skipping the closed Sunday", async () => {
    const written = await withVenue(venue.id, (tx) =>
      extendDailyMenus(tx, venue.id, content, "2026-12-14"),
    );
    expect(written).toBeGreaterThan(0);
    const dates = await datesFrom("2026-12-14");
    // 14…27 December without the Sundays (20th, 27th).
    expect(dates).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
    ]);
    expect(
      await withVenue(venue.id, (tx) => extendDailyMenus(tx, venue.id, content, "2026-12-14")),
    ).toBe(0);
  });
});
