import { eq, getTableColumns } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { withVenue } from "@/server/db/tenant";
import { seedStatHistory } from "@/server/db/tenant/seed-stats";
import {
  contexts,
  items,
  statItemViewsDaily,
  statLocalesDaily,
  statScansHourly,
  statSearchMissesDaily,
} from "@/server/db/tenant/tables";
import { recordStatEvent, searchTerm } from "@/server/stats/beacon";

import {
  createMenuBase,
  createVenue,
  type MenuBase,
  removeVenues,
  type TestVenue,
} from "./fixtures";

/**
 * Cookieless statistics (D-34; REQ-031, BR-IST-001). Real database; the build-time registry is
 * stubbed (test venues are not in it).
 */
vi.mock("@/platform/tenant/registry", async (original) => ({
  ...(await original<typeof import("@/platform/tenant/registry")>()),
  getVenue: (slug: string) => (slug.startsWith("t-") ? { slug, locales: ["tr", "en"] } : null),
}));

// 2026-12-08 09:30 in Istanbul (UTC+3)
const NOW = new Date("2026-12-08T06:30:00Z");

describe("BR-IST-001: statistics keep counts only", () => {
  it("no statistics table has a column for a visitor, an address or an exact time", () => {
    for (const table of [
      statScansHourly,
      statItemViewsDaily,
      statLocalesDaily,
      statSearchMissesDaily,
    ]) {
      const names = Object.keys(getTableColumns(table));
      expect(names.filter((name) => /ip|agent|user|session|cookie|At$/i.test(name))).toEqual([]);
    }
  });

  it("drops search terms that could be personal data", () => {
    expect(searchTerm("  Isırgan   ÇORBASI ")).toBe("ısırgan çorbası");
    expect(searchTerm("0532 123 4567")).toBeNull();
    expect(searchTerm("ahmet@example.com")).toBeNull();
    expect(searchTerm("https://x.test")).toBeNull();
    expect(searchTerm("a")).toBeNull();
  });
});

describe("REQ-031: counting events", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;

  beforeAll(async () => {
    venue = await createVenue("ist-a");
    other = await createVenue("ist-b");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    otherBase = await withVenue(other.id, (tx) => createMenuBase(tx, other.id));
    await withVenue(venue.id, (tx) =>
      tx.insert(contexts).values({ venueId: venue.id, code: "M12", kind: "table", name: "12" }),
    );
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
  });

  it("adds scans per local hour and context; an unknown code counts as the venue's own QR", async () => {
    const m = venue.slug;
    expect(await recordStatEvent({ t: "scan", m, l: "tr", b: "M12" }, NOW)).toBe(true);
    expect(await recordStatEvent({ t: "scan", m, l: "en", b: "M12" }, NOW)).toBe(true);
    expect(await recordStatEvent({ t: "scan", m, l: "tr", b: "YOK" }, NOW)).toBe(true);
    expect(await recordStatEvent({ t: "scan", m, l: "ar" }, NOW)).toBe(false); // not its language

    const rows = await withVenue(venue.id, async (tx) => ({
      scans: await tx
        .select({
          day: statScansHourly.day,
          hour: statScansHourly.hour,
          code: statScansHourly.contextCode,
          count: statScansHourly.count,
        })
        .from(statScansHourly)
        .orderBy(statScansHourly.contextCode),
      locales: await tx
        .select({ locale: statLocalesDaily.locale, count: statLocalesDaily.count })
        .from(statLocalesDaily)
        .orderBy(statLocalesDaily.locale),
    }));
    expect(rows.scans).toEqual([
      { day: "2026-12-08", hour: 9, code: "", count: 1 },
      { day: "2026-12-08", hour: 9, code: "M12", count: 2 },
    ]);
    expect(rows.locales).toEqual([
      { locale: "en", count: 1 },
      { locale: "tr", count: 2 },
    ]);
  });

  it("counts a view of the venue's published product only, and a clean missed search", async () => {
    await withVenue(venue.id, (tx) => tx.update(items).set({ status: "published" }));
    const m = venue.slug;
    expect(await recordStatEvent({ t: "view", m, i: base.itemId }, NOW)).toBe(true);
    expect(await recordStatEvent({ t: "view", m, i: otherBase.itemId }, NOW)).toBe(false);
    expect(await recordStatEvent({ t: "miss", m, q: "Isırgan" }, NOW)).toBe(true);
    expect(await recordStatEvent({ t: "miss", m, q: "05321234567" }, NOW)).toBe(false);
    expect(await recordStatEvent({ t: "scan", m: "t-yok-boyle", l: "tr" }, NOW)).toBe(false);

    const rows = await withVenue(venue.id, async (tx) => ({
      views: await tx
        .select({ itemId: statItemViewsDaily.itemId, count: statItemViewsDaily.count })
        .from(statItemViewsDaily),
      misses: await tx
        .select({ term: statSearchMissesDaily.term, count: statSearchMissesDaily.count })
        .from(statSearchMissesDaily),
    }));
    expect(rows.views).toEqual([{ itemId: base.itemId, count: 1 }]);
    expect(rows.misses).toEqual([{ term: "ısırgan", count: 1 }]);
    const otherViews = await withVenue(other.id, (tx) =>
      tx.select().from(statItemViewsDaily).where(eq(statItemViewsDaily.itemId, otherBase.itemId)),
    );
    expect(otherViews).toEqual([]);
  });

  it("seeds a deterministic history once, with one table never scanned", async () => {
    const demo = await createVenue("ist-tohum");
    try {
      await withVenue(demo.id, (tx) => createMenuBase(tx, demo.id));
      const facts = { slug: "tohum", timeZone: "Europe/Istanbul", locales: ["tr", "en"] };
      expect(await seedStatHistory(demo.id, facts, { weeks: 2, now: NOW })).toEqual({
        written: true,
        days: 14,
      });
      expect(await seedStatHistory(demo.id, facts, { weeks: 2, now: NOW })).toEqual({
        written: false,
        days: 0,
      });
      const byCode = await withVenue(demo.id, async (tx) => {
        const rows = await tx.select().from(statScansHourly);
        const days = new Set(rows.map((row) => row.day));
        const totals = new Map<string, number>();
        for (const row of rows) {
          totals.set(row.contextCode, (totals.get(row.contextCode) ?? 0) + row.count);
        }
        return { totals, first: [...days].toSorted()[0], last: [...days].toSorted().at(-1) };
      });
      expect(byCode.first).toBe("2026-11-24");
      expect(byCode.last).toBe("2026-12-07");
      expect(byCode.totals.get("M8")).toBeUndefined();
      expect(byCode.totals.get("M1")).toBeGreaterThan(0);
    } finally {
      await removeVenues([demo.id]);
    }
  });
});
