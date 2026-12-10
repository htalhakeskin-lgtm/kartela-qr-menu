import "server-only";

import { LOCALE_NAMES } from "@/config/locale-names";
import { localTime } from "@/platform/menu/clock";
import {
  type DayRange,
  localeShares,
  scanRows,
  scansByContext,
  scansByDay,
  scansByHour,
  scansByWeekdayHour,
  topItems,
  topMisses,
  withVenue,
} from "@/server/db/tenant";

import { CONTEXT_KIND_LABELS } from "./contexts";

/**
 * Statistics screens (D-35; SCR-116, SCR-102, REQ-031): the counters of D-34 summed over a range
 * of the venue's local days that ends today. Nothing here is about a visitor.
 */
export const STAT_RANGES = [7, 28, 70] as const;
export type StatRange = (typeof STAT_RANGES)[number];
export const DEFAULT_RANGE: StatRange = 28;
export const TOP_LIMIT = 10;
export const WEEKDAY_LABELS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

export function parseRange(value: unknown): StatRange {
  const days = Number(value);
  return (STAT_RANGES as readonly number[]).includes(days) ? (days as StatRange) : DEFAULT_RANGE;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** The venue's local day `offset` days before `now` ("YYYY-MM-DD"). */
export function localDay(now: Date, timeZone: string, offset = 0): string {
  const local = localTime(now, timeZone);
  const date = new Date(Date.UTC(local.year, local.month - 1, local.day) - offset * 86_400_000);
  return `${String(date.getUTCFullYear())}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function dayRange(days: StatRange, now: Date, timeZone: string): DayRange {
  return { from: localDay(now, timeZone, days - 1), to: localDay(now, timeZone) };
}

const contextLabel = (kind: string, name: string) =>
  `${(CONTEXT_KIND_LABELS as Record<string, string>)[kind] ?? kind} ${name}`;

export async function statsView(
  venue: { id: string; timezone: string },
  days: StatRange,
  now: Date = new Date(),
) {
  const range = dayRange(days, now, venue.timezone);
  const data = await withVenue(venue.id, async (tx) => ({
    grid: await scansByWeekdayHour(tx, range),
    byDay: await scansByDay(tx, range),
    byContext: await scansByContext(tx, range),
    items: await topItems(tx, range, TOP_LIMIT),
    locales: await localeShares(tx, range),
    misses: await topMisses(tx, range, TOP_LIMIT),
  }));

  const total = data.byDay.reduce((sum, row) => sum + row.count, 0);
  const busiestDay = data.byDay.reduce<{ day: string; count: number } | null>(
    (best, row) => (!best || row.count > best.count ? row : best),
    null,
  );
  // Hours that ever had a scan in the range frame the grid (no empty night columns).
  const hours = [...new Set(data.grid.map((cell) => cell.hour))].toSorted((a, b) => a - b);
  const firstHour = hours[0] ?? 8;
  const lastHour = hours.at(-1) ?? 22;
  const cells = new Map(
    data.grid.map((cell) => [`${String(cell.weekday)}:${String(cell.hour)}`, cell.count]),
  );
  const hourTotals = new Map<number, number>();
  for (const cell of data.grid) {
    hourTotals.set(cell.hour, (hourTotals.get(cell.hour) ?? 0) + cell.count);
  }
  const busiestHour = [...hourTotals.entries()].reduce<[number, number] | null>(
    (best, entry) => (!best || entry[1] > best[1] ? entry : best),
    null,
  );
  const localeTotal = data.locales.reduce((sum, row) => sum + row.count, 0);

  return {
    days,
    range,
    total,
    dailyAverage: total / days,
    busiestDay,
    busiestHour: busiestHour ? busiestHour[0] : null,
    heatmap: {
      hours: Array.from({ length: lastHour - firstHour + 1 }, (_, index) => firstHour + index),
      rows: WEEKDAY_LABELS.map((label, index) => ({
        label,
        weekday: index + 1,
        cells: Array.from({ length: lastHour - firstHour + 1 }, (_, offset) => {
          const hour = firstHour + offset;
          return { hour, count: cells.get(`${String(index + 1)}:${String(hour)}`) ?? 0 };
        }),
      })),
      max: data.grid.reduce((max, cell) => Math.max(max, cell.count), 0),
    },
    contexts: [
      { key: "", label: "Mekânın QR'ı / adres", zone: null, count: data.byContext.own },
      ...data.byContext.contexts.map((context) => ({
        key: context.code,
        label: contextLabel(context.kind, context.name),
        zone: context.zone,
        count: context.count,
      })),
    ],
    items: data.items.map((item) => ({ id: item.itemId, name: item.name.tr, count: item.count })),
    locales: data.locales.map((row) => ({
      locale: row.locale,
      label: LOCALE_NAMES[row.locale] ?? row.locale,
      count: row.count,
      share: localeTotal > 0 ? row.count / localeTotal : 0,
    })),
    misses: data.misses,
  };
}
export type StatsView = Awaited<ReturnType<typeof statsView>>;

/** Today on the dashboard (SCR-102): scans per hour so far and today's missed searches. */
export async function todayStats(venue: { id: string; timezone: string }, now: Date = new Date()) {
  const day = localDay(now, venue.timezone);
  const { hours, misses } = await withVenue(venue.id, async (tx) => ({
    hours: await scansByHour(tx, day),
    misses: await topMisses(tx, { from: day, to: day }, 5),
  }));
  const byHour = new Map(hours.map((row) => [row.hour, row.count]));
  const yesterday = localDay(now, venue.timezone, 1);
  const before = await withVenue(venue.id, (tx) =>
    scansByDay(tx, { from: yesterday, to: yesterday }),
  );
  return {
    total: hours.reduce((sum, row) => sum + row.count, 0),
    yesterday: before[0]?.count ?? 0,
    hours: Array.from({ length: 16 }, (_, index) => {
      const hour = index + 8;
      return { hour, count: byHour.get(hour) ?? 0 };
    }),
    currentHour: Math.floor(localTime(now, venue.timezone).minutes / 60),
    misses,
  };
}

/** The scans CSV (SCR-116): one row per day, hour and QR, `;`-separated with a BOM for Excel. */
export async function scansCsv(
  venue: { id: string; timezone: string },
  days: StatRange,
  now: Date = new Date(),
) {
  const range = dayRange(days, now, venue.timezone);
  const rows = await withVenue(venue.id, (tx) => scanRows(tx, range));
  const lines = [
    "Gün;Saat;QR;Okutma",
    ...rows.map(
      (row) => `${row.day};${pad(row.hour)}:00;${row.code || "Mekânın QR'ı"};${String(row.count)}`,
    ),
  ];
  return { range, csv: `﻿${lines.join("\r\n")}\r\n` };
}
