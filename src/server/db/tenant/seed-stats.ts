import "server-only";

import { createHash } from "node:crypto";

import { and, asc, eq } from "drizzle-orm";

import { localTime } from "@/platform/menu/clock";

import { withVenue } from "./scope";
import {
  contexts,
  items,
  statItemViewsDaily,
  statLocalesDaily,
  statScansHourly,
  statSearchMissesDaily,
} from "./tables";

/**
 * Demo statistics (D-34; REQ-031, 17-icerik-ve-demo-verisi §rapor): a fixed-pattern history of
 * `weeks` weeks up to yesterday, so the statistics screens open full. Weekdays peak in the
 * morning, weekends in the early afternoon; tables differ in use and the last one is never
 * scanned (the "unused table" the report should reveal). Deterministic: the same venue and day
 * always give the same numbers. Written only into a venue without statistics; also seeds demo
 * tables (Masa 1–8) when the venue has no contexts yet.
 */
const TABLES = 8;
/** Where the code is printed when it is not a table (D-52 sunbeds, D-53 hotel rooms). */
const PLACES: Record<string, { kind: string; code: string; first: number }> = {
  beach_bar: { kind: "sunbed", code: "S", first: 1 },
  room_service: { kind: "room", code: "O", first: 101 },
};
const MISSES = ["ısırgan", "glutensiz ekmek", "yulaf sütü", "vegan tatlı", "mantı", "kafeinsiz"];

/** 0–1, stable per key. */
function noise(key: string): number {
  return createHash("sha256").update(key).digest().readUInt32BE(0) / 0xffffffff;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Local calendar days, oldest first, ending yesterday. */
function pastDays(now: Date, timeZone: string, count: number): { day: string; weekday: number }[] {
  const today = localTime(now, timeZone);
  const base = Date.UTC(today.year, today.month - 1, today.day);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(base - (count - index) * 86_400_000);
    return {
      day: `${String(date.getUTCFullYear())}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`,
      weekday: date.getUTCDay() === 0 ? 7 : date.getUTCDay(),
    };
  });
}

/**
 * Deletes a venue's statistics so seedStatHistory writes a fresh history: used when a demo venue's
 * content is rewritten (D-40), which leaves product views of the old items behind (cascade) and
 * the rest pointing at a menu that no longer exists.
 */
export async function resetStatHistory(venueId: string): Promise<void> {
  await withVenue(venueId, async (tx) => {
    await tx.delete(statScansHourly).where(eq(statScansHourly.venueId, venueId));
    await tx.delete(statItemViewsDaily).where(eq(statItemViewsDaily.venueId, venueId));
    await tx.delete(statLocalesDaily).where(eq(statLocalesDaily.venueId, venueId));
    await tx.delete(statSearchMissesDaily).where(eq(statSearchMissesDaily.venueId, venueId));
  });
}

/** Expected scans in one hour: a morning peak on weekdays, an afternoon one at weekends. */
function hourlyLoad(hour: number, weekday: number): number {
  if (hour < 8 || hour > 21) return 0;
  const weekend = weekday >= 6;
  const peak = weekend ? 14 : 9;
  const height = weekend ? 9 : 7;
  const spread = weekend ? 3.2 : 2.2;
  const evening = hour >= 18 ? 2 : 0;
  return height * Math.exp(-((hour - peak) ** 2) / (2 * spread ** 2)) + evening + 2.2;
}

async function insertChunks<T>(rows: T[], write: (chunk: T[]) => Promise<unknown>) {
  for (let start = 0; start < rows.length; start += 500) {
    await write(rows.slice(start, start + 500));
  }
}

export async function seedStatHistory(
  venueId: string,
  venue: { slug: string; timeZone: string; locales: readonly string[]; kind?: string },
  options: { weeks?: number; now?: Date } = {},
): Promise<{ written: boolean; days: number }> {
  const days = pastDays(options.now ?? new Date(), venue.timeZone, (options.weeks ?? 10) * 7);
  return withVenue(venueId, async (tx) => {
    const [existing] = await tx.select({ id: statScansHourly.id }).from(statScansHourly).limit(1);
    if (existing) return { written: false, days: 0 };

    let codes = (
      await tx.select({ code: contexts.code }).from(contexts).orderBy(asc(contexts.sort))
    ).map((row) => row.code);
    if (codes.length === 0) {
      const place = PLACES[venue.kind ?? ""] ?? { kind: "table", code: "M", first: 1 };
      const demo = Array.from({ length: TABLES }, (_, index) => ({
        venueId,
        code: `${place.code}${String(place.first + index)}`,
        kind: place.kind,
        name: String(place.first + index),
        sort: index,
      }));
      await tx.insert(contexts).values(demo);
      codes = demo.map((row) => row.code);
    }
    // The last table is never scanned; the venue's own QR (front door, window) takes a share.
    const used = ["", ...codes.slice(0, -1)];
    const weight = (code: string, index: number) => (code === "" ? 1.4 : 1 - index * 0.07);

    const published = await tx
      .select({ id: items.id })
      .from(items)
      .where(and(eq(items.status, "published")))
      .orderBy(asc(items.createdAt), asc(items.id));

    const scans: (typeof statScansHourly.$inferInsert)[] = [];
    const localesRows: (typeof statLocalesDaily.$inferInsert)[] = [];
    const views: (typeof statItemViewsDaily.$inferInsert)[] = [];
    const misses: (typeof statSearchMissesDaily.$inferInsert)[] = [];
    const share = venue.locales.map((locale, index) => ({
      locale,
      part: index === 0 ? 0.8 : 0.2 / Math.max(1, venue.locales.length - 1),
    }));

    for (const { day, weekday } of days) {
      let total = 0;
      for (let hour = 0; hour < 24; hour += 1) {
        const load = hourlyLoad(hour, weekday);
        if (load === 0) continue;
        used.forEach((code, index) => {
          const value = Math.round(
            (load *
              weight(code, index) *
              (0.5 + noise(`${venue.slug}:${day}:${String(hour)}:${code}`))) /
              Math.max(3, used.length / 2),
          );
          if (value <= 0) return;
          total += value;
          scans.push({ venueId, day, hour, contextCode: code, count: value });
        });
      }
      for (const { locale, part } of share) {
        const value = Math.round(total * part);
        if (value > 0) localesRows.push({ venueId, day, locale, count: value });
      }
      published.forEach((item, index) => {
        // A few favourites, a long tail.
        const value = Math.round(
          (total * 0.35 * (0.4 + noise(`${venue.slug}:${day}:${item.id}`))) / (index + 2),
        );
        if (value > 0) views.push({ venueId, day, itemId: item.id, count: value });
      });
      MISSES.forEach((term, index) => {
        const value = Math.floor(noise(`${venue.slug}:${day}:${term}`) * (4 - index * 0.5));
        if (value > 0) misses.push({ venueId, day, term, count: value });
      });
    }

    await insertChunks(scans, (chunk) => tx.insert(statScansHourly).values(chunk));
    await insertChunks(localesRows, (chunk) => tx.insert(statLocalesDaily).values(chunk));
    await insertChunks(views, (chunk) => tx.insert(statItemViewsDaily).values(chunk));
    await insertChunks(misses, (chunk) => tx.insert(statSearchMissesDaily).values(chunk));
    return { written: true, days: days.length };
  });
}
