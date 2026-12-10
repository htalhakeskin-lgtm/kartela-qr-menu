import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { pruneStats, withVenue } from "@/server/db/tenant";
import { contexts, items, statScansHourly } from "@/server/db/tenant/tables";
import { retentionStart } from "@/server/menu/day-end";
import { dayRange, parseRange, scansCsv, statsView, todayStats } from "@/server/panel/stats";
import { recordStatEvent } from "@/server/stats/beacon";

import {
  createMenuBase,
  createVenue,
  type MenuBase,
  removeVenues,
  type TestVenue,
} from "./fixtures";

/**
 * Statistics screens (D-35; SCR-116, SCR-102): the sums over a range of local days, today on the
 * dashboard, the CSV and the 13-month retention (P-04). Real database; the registry is stubbed.
 */
vi.mock("@/platform/tenant/registry", async (original) => ({
  ...(await original<typeof import("@/platform/tenant/registry")>()),
  getVenue: (slug: string) => (slug.startsWith("t-") ? { slug, locales: ["tr", "en"] } : null),
}));

const TZ = "Europe/Istanbul";
// Tuesday 2026-12-08 14:30 in Istanbul (UTC+3)
const NOW = new Date("2026-12-08T11:30:00Z");
const at = (iso: string) => new Date(iso);

describe("statistics ranges", () => {
  it("parses only the offered ranges and counts local days ending today", () => {
    expect(parseRange("7")).toBe(7);
    expect(parseRange("70")).toBe(70);
    expect(parseRange("365")).toBe(28);
    expect(parseRange(undefined)).toBe(28);
    expect(dayRange(7, NOW, TZ)).toEqual({ from: "2026-12-02", to: "2026-12-08" });
    // 23:30 UTC on the 7th is already the 8th in Istanbul
    expect(dayRange(7, at("2026-12-07T23:30:00Z"), TZ).to).toBe("2026-12-08");
  });

  it("P-04: keeps 13 months of statistics", () => {
    expect(retentionStart(NOW, TZ)).toBe("2025-11-08");
  });
});

describe("SCR-116: statistics view", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;

  beforeAll(async () => {
    venue = await createVenue("istp-a");
    other = await createVenue("istp-b");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    await withVenue(venue.id, async (tx) => {
      await tx.update(items).set({ status: "published" });
      await tx.insert(contexts).values([
        { venueId: venue.id, code: "M1", kind: "table", name: "1" },
        { venueId: venue.id, code: "M2", kind: "table", name: "2" },
      ]);
    });
    const m = venue.slug;
    // Tuesday 8th 10:xx ×3 at table 1, Monday 7th 10:xx ×1 own QR, Monday 7th 14:xx ×1 table 1
    await recordStatEvent({ t: "scan", m, l: "tr", b: "M1" }, at("2026-12-08T07:10:00Z"));
    await recordStatEvent({ t: "scan", m, l: "en", b: "M1" }, at("2026-12-08T07:20:00Z"));
    await recordStatEvent({ t: "scan", m, l: "tr", b: "M1" }, at("2026-12-08T07:40:00Z"));
    await recordStatEvent({ t: "scan", m, l: "tr" }, at("2026-12-07T07:20:00Z"));
    await recordStatEvent({ t: "scan", m, l: "tr", b: "M1" }, at("2026-12-07T11:20:00Z"));
    // Outside a 7-day range
    await recordStatEvent({ t: "scan", m, l: "tr" }, at("2026-11-20T07:20:00Z"));
    await recordStatEvent({ t: "view", m, i: base.itemId }, NOW);
    await recordStatEvent({ t: "miss", m, q: "matcha" }, NOW);
    await recordStatEvent({ t: "miss", m, q: "matcha" }, NOW);
    // Another venue's counts never show
    await recordStatEvent({ t: "scan", m: other.slug, l: "tr" }, NOW);
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
  });

  it("sums scans, the busiest day and hour, the heatmap, contexts and languages", async () => {
    const view = await statsView({ id: venue.id, timezone: TZ }, 7, NOW);
    expect(view.total).toBe(5);
    expect(view.busiestDay).toEqual({ day: "2026-12-08", count: 3 });
    expect(view.busiestHour).toBe(10);
    expect(view.heatmap.hours).toEqual([10, 11, 12, 13, 14]);
    expect(view.heatmap.max).toBe(3);
    expect(view.heatmap.rows[1]?.cells[0]).toEqual({ hour: 10, count: 3 }); // Sal 10:00
    expect(view.heatmap.rows[0]?.cells[4]).toEqual({ hour: 14, count: 1 }); // Pzt 14:00
    expect(view.contexts.map((row) => [row.key, row.count])).toEqual([
      ["", 1],
      ["M1", 4],
      ["M2", 0],
    ]);
    expect(view.items.map((row) => [row.id, row.count])).toEqual([[base.itemId, 1]]);
    expect(view.locales.map((row) => [row.locale, row.count, row.share])).toEqual([
      ["tr", 4, 0.8],
      ["en", 1, 0.2],
    ]);
    expect(view.misses).toEqual([{ term: "matcha", count: 2 }]);

    const wide = await statsView({ id: venue.id, timezone: TZ }, 28, NOW);
    expect(wide.total).toBe(6);
  });

  it("shows today by hour against yesterday on the dashboard", async () => {
    const today = await todayStats({ id: venue.id, timezone: TZ }, NOW);
    expect(today.total).toBe(3);
    expect(today.yesterday).toBe(2);
    expect(today.currentHour).toBe(14);
    expect(today.hours).toHaveLength(16);
    expect(today.hours.find((entry) => entry.hour === 10)?.count).toBe(3);
    expect(today.misses).toEqual([{ term: "matcha", count: 2 }]);
  });

  it("writes one CSV row per day, hour and QR", async () => {
    const { csv, range } = await scansCsv({ id: venue.id, timezone: TZ }, 7, NOW);
    expect(range).toEqual({ from: "2026-12-02", to: "2026-12-08" });
    const lines = csv
      .replace(/^\uFEFF/, "")
      .trimEnd()
      .split("\r\n");
    expect(lines[0]).toBe("Gün;Saat;QR;Okutma");
    expect(lines.slice(1).toSorted()).toEqual(
      [
        "2026-12-07;10:00;Mekânın QR'ı;1",
        "2026-12-07;14:00;M1;1",
        "2026-12-08;10:00;M1;3",
      ].toSorted(),
    );
  });

  it("P-04: pruning drops only the days before the cut-off", async () => {
    await withVenue(venue.id, (tx) => pruneStats(tx, "2026-12-01"));
    const days = await withVenue(venue.id, async (tx) =>
      [...new Set((await tx.select().from(statScansHourly)).map((row) => row.day))].toSorted(),
    );
    expect(days).toEqual(["2026-12-07", "2026-12-08"]);
    const others = await withVenue(other.id, (tx) => tx.select().from(statScansHourly));
    expect(others).toHaveLength(1);
  });
});
