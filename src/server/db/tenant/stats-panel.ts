import "server-only";

import { and, asc, desc, eq, gte, lt, lte, sql } from "drizzle-orm";

import type { TenantTx } from "./scope";
import {
  contexts,
  items,
  statItemViewsDaily,
  statLocalesDaily,
  statScansHourly,
  statSearchMissesDaily,
} from "./tables";

/**
 * Statistics reads for the panel (D-35; SCR-116, SCR-102, REQ-031): sums over a range of the
 * venue's local days (`from` … `to`, inclusive, "YYYY-MM-DD"). Inside withVenue; row level
 * security keeps them to the venue. Run one after another (one connection per transaction).
 */
export type DayRange = { from: string; to: string };

const inRange = (
  column: typeof statScansHourly.day | typeof statItemViewsDaily.day,
  range: DayRange,
) => and(gte(column, range.from), lte(column, range.to));

/** Scans per ISO weekday (1 = Monday) and hour. */
export async function scansByWeekdayHour(tx: TenantTx, range: DayRange) {
  const weekday = sql<number>`extract(isodow from ${statScansHourly.day})::int`;
  const rows = await tx
    .select({
      weekday,
      hour: statScansHourly.hour,
      count: sql<number>`sum(${statScansHourly.count})::int`,
    })
    .from(statScansHourly)
    .where(inRange(statScansHourly.day, range))
    .groupBy(weekday, statScansHourly.hour);
  return rows;
}

/** Scans per day (for the totals and the busiest day). */
export async function scansByDay(tx: TenantTx, range: DayRange) {
  return tx
    .select({ day: statScansHourly.day, count: sql<number>`sum(${statScansHourly.count})::int` })
    .from(statScansHourly)
    .where(inRange(statScansHourly.day, range))
    .groupBy(statScansHourly.day)
    .orderBy(asc(statScansHourly.day));
}

/** Every context of the venue with its scans (zero for a table nobody scanned), and the own QR. */
export async function scansByContext(tx: TenantTx, range: DayRange) {
  const counted = await tx
    .select({
      code: statScansHourly.contextCode,
      count: sql<number>`sum(${statScansHourly.count})::int`,
    })
    .from(statScansHourly)
    .where(inRange(statScansHourly.day, range))
    .groupBy(statScansHourly.contextCode);
  const known = await tx
    .select({ code: contexts.code, kind: contexts.kind, name: contexts.name, zone: contexts.zone })
    .from(contexts)
    .orderBy(asc(contexts.sort), asc(contexts.code));
  const counts = new Map(counted.map((row) => [row.code, row.count]));
  return {
    own: counts.get("") ?? 0,
    contexts: known.map((context) => ({ ...context, count: counts.get(context.code) ?? 0 })),
  };
}

export async function topItems(tx: TenantTx, range: DayRange, limit: number) {
  const total = sql<number>`sum(${statItemViewsDaily.count})::int`;
  return tx
    .select({ itemId: statItemViewsDaily.itemId, name: items.name, count: total })
    .from(statItemViewsDaily)
    .innerJoin(items, eq(items.id, statItemViewsDaily.itemId))
    .where(inRange(statItemViewsDaily.day, range))
    .groupBy(statItemViewsDaily.itemId, items.name)
    .orderBy(desc(total), asc(statItemViewsDaily.itemId))
    .limit(limit);
}

export async function localeShares(tx: TenantTx, range: DayRange) {
  const total = sql<number>`sum(${statLocalesDaily.count})::int`;
  return tx
    .select({ locale: statLocalesDaily.locale, count: total })
    .from(statLocalesDaily)
    .where(and(gte(statLocalesDaily.day, range.from), lte(statLocalesDaily.day, range.to)))
    .groupBy(statLocalesDaily.locale)
    .orderBy(desc(total));
}

export async function topMisses(tx: TenantTx, range: DayRange, limit: number) {
  const total = sql<number>`sum(${statSearchMissesDaily.count})::int`;
  return tx
    .select({ term: statSearchMissesDaily.term, count: total })
    .from(statSearchMissesDaily)
    .where(
      and(gte(statSearchMissesDaily.day, range.from), lte(statSearchMissesDaily.day, range.to)),
    )
    .groupBy(statSearchMissesDaily.term)
    .orderBy(desc(total), asc(statSearchMissesDaily.term))
    .limit(limit);
}

/** One day's scans per hour (the dashboard's strip). */
export async function scansByHour(tx: TenantTx, day: string) {
  return tx
    .select({ hour: statScansHourly.hour, count: sql<number>`sum(${statScansHourly.count})::int` })
    .from(statScansHourly)
    .where(eq(statScansHourly.day, day))
    .groupBy(statScansHourly.hour)
    .orderBy(asc(statScansHourly.hour));
}

/** CSV rows: every hourly counter in the range. */
export async function scanRows(tx: TenantTx, range: DayRange) {
  return tx
    .select({
      day: statScansHourly.day,
      hour: statScansHourly.hour,
      code: statScansHourly.contextCode,
      count: statScansHourly.count,
    })
    .from(statScansHourly)
    .where(inRange(statScansHourly.day, range))
    .orderBy(asc(statScansHourly.day), asc(statScansHourly.hour), asc(statScansHourly.contextCode));
}

/** P-04: counters older than `before` (a local day) are removed by the nightly job. */
export async function pruneStats(tx: TenantTx, before: string): Promise<void> {
  await tx.delete(statScansHourly).where(lt(statScansHourly.day, before));
  await tx.delete(statItemViewsDaily).where(lt(statItemViewsDaily.day, before));
  await tx.delete(statLocalesDaily).where(lt(statLocalesDaily.day, before));
  await tx.delete(statSearchMissesDaily).where(lt(statSearchMissesDaily.day, before));
}
