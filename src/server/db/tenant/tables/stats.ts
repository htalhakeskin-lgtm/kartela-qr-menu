import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  integer,
  pgTable,
  smallint,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { id } from "../../columns";
import { tenantPolicy } from "../policy";
import { venueColumn } from "./checks";
import { items } from "./menu";

/**
 * Cookieless statistics (D-34; REQ-031, BR-IST-001): counters only, never an event log. No row
 * holds a visitor, an IP or a time finer than the hour; days and hours are the venue's local
 * time. The beacon endpoint adds one to the matching row (upsert on the unique key).
 */
const day = () => date({ mode: "string" }).notNull();
const count = () => integer().notNull().default(0);

/** Menu opens per hour and QR context ('' = the venue's own QR or a typed address). */
export const statScansHourly = pgTable(
  "stat_scans_hourly",
  {
    id: id(),
    venueId: venueColumn(),
    day: day(),
    hour: smallint().notNull(),
    contextCode: text().notNull().default(""),
    count: count(),
  },
  (table) => [
    unique("ux_stat_scans_hourly_key").on(table.venueId, table.day, table.hour, table.contextCode),
    check("ck_stat_scans_hourly_hour", sql`${table.hour} between 0 and 23`),
    tenantPolicy("stat_scans_hourly", table.venueId),
  ],
);

/** Product panel / page opens per day. */
export const statItemViewsDaily = pgTable(
  "stat_item_views_daily",
  {
    id: id(),
    venueId: venueColumn(),
    day: day(),
    itemId: uuid().notNull(),
    count: count(),
  },
  (table) => [
    unique("ux_stat_item_views_daily_key").on(table.venueId, table.day, table.itemId),
    foreignKey({
      name: "fk_stat_item_views_daily_item",
      columns: [table.venueId, table.itemId],
      foreignColumns: [items.venueId, items.id],
    }).onDelete("cascade"),
    tenantPolicy("stat_item_views_daily", table.venueId),
  ],
);

/** Menu opens per day and page language. */
export const statLocalesDaily = pgTable(
  "stat_locales_daily",
  {
    id: id(),
    venueId: venueColumn(),
    day: day(),
    locale: text().notNull(),
    count: count(),
  },
  (table) => [
    unique("ux_stat_locales_daily_key").on(table.venueId, table.day, table.locale),
    check("ck_stat_locales_daily_locale", sql`${table.locale} ~ '^[a-z]{2}$'`),
    tenantPolicy("stat_locales_daily", table.venueId),
  ],
);

/** Searches that found nothing, per day and normalised term (no digits runs, no addresses). */
export const statSearchMissesDaily = pgTable(
  "stat_search_misses_daily",
  {
    id: id(),
    venueId: venueColumn(),
    day: day(),
    term: text().notNull(),
    count: count(),
  },
  (table) => [
    unique("ux_stat_search_misses_daily_key").on(table.venueId, table.day, table.term),
    check("ck_stat_search_misses_daily_term", sql`length(${table.term}) between 2 and 40`),
    tenantPolicy("stat_search_misses_daily", table.venueId),
  ],
);
