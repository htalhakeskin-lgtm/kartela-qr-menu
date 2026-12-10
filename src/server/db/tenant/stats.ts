import "server-only";

import { and, eq, sql } from "drizzle-orm";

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
 * Cookieless counters (D-34; REQ-031, BR-IST-001). Each call adds to one aggregate row inside the
 * venue's scope; nothing about the visitor is written. `day` is the venue's local calendar day.
 */
export type StatScan = { day: string; hour: number; contextCode: string; locale: string };

export async function countScan(tx: TenantTx, venueId: string, scan: StatScan): Promise<void> {
  // Only a code the venue has: anything else counts as the venue's own QR.
  const [known] = scan.contextCode
    ? await tx
        .select({ id: contexts.id })
        .from(contexts)
        .where(eq(contexts.code, scan.contextCode))
        .limit(1)
    : [];
  await tx
    .insert(statScansHourly)
    .values({
      venueId,
      day: scan.day,
      hour: scan.hour,
      contextCode: known ? scan.contextCode : "",
      count: 1,
    })
    .onConflictDoUpdate({
      target: [
        statScansHourly.venueId,
        statScansHourly.day,
        statScansHourly.hour,
        statScansHourly.contextCode,
      ],
      set: { count: sql`${statScansHourly.count} + 1` },
    });
  await tx
    .insert(statLocalesDaily)
    .values({ venueId, day: scan.day, locale: scan.locale, count: 1 })
    .onConflictDoUpdate({
      target: [statLocalesDaily.venueId, statLocalesDaily.day, statLocalesDaily.locale],
      set: { count: sql`${statLocalesDaily.count} + 1` },
    });
}

/** False when the product is not the venue's (the event is dropped). */
export async function countItemView(
  tx: TenantTx,
  venueId: string,
  view: { day: string; itemId: string },
): Promise<boolean> {
  const [item] = await tx
    .select({ id: items.id })
    .from(items)
    .where(and(eq(items.id, view.itemId), eq(items.status, "published")))
    .limit(1);
  if (!item) return false;
  await tx
    .insert(statItemViewsDaily)
    .values({ venueId, day: view.day, itemId: view.itemId, count: 1 })
    .onConflictDoUpdate({
      target: [statItemViewsDaily.venueId, statItemViewsDaily.day, statItemViewsDaily.itemId],
      set: { count: sql`${statItemViewsDaily.count} + 1` },
    });
  return true;
}

export async function countSearchMiss(
  tx: TenantTx,
  venueId: string,
  miss: { day: string; term: string },
): Promise<void> {
  await tx
    .insert(statSearchMissesDaily)
    .values({ venueId, day: miss.day, term: miss.term, count: 1 })
    .onConflictDoUpdate({
      target: [
        statSearchMissesDaily.venueId,
        statSearchMissesDaily.day,
        statSearchMissesDaily.term,
      ],
      set: { count: sql`${statSearchMissesDaily.count} + 1` },
    });
}
