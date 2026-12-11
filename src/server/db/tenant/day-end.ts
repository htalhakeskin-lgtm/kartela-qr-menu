import "server-only";

import { and, eq, gte, isNotNull, lte } from "drizzle-orm";

import type { MenuContent } from "@/platform/menu/content";

import type { TenantTx } from "./scope";
import { dailyPlan } from "./seed-content";
import { dailyMenuEntries, itemAvailability, items, menus } from "./tables";

/**
 * Day-end housekeeping of one venue (P-01, BR-MST-001): sold-out marks whose end has passed are
 * removed, so the panel and the next build show the product as available. The menu page already
 * hides an expired mark in the browser; this keeps the stored state honest. Indefinite marks stay.
 * Returns how many marks were cleared.
 */
export async function clearExpiredSoldOut(tx: TenantTx, now: Date): Promise<number> {
  const cleared = await tx
    .update(itemAvailability)
    .set({ soldOutUntil: null })
    .where(and(isNotNull(itemAvailability.soldOutUntil), lte(itemAvailability.soldOutUntil, now)))
    .returning({ id: itemAvailability.id });
  return cleared.length;
}

/**
 * Keeps a demo venue's daily menus filled (D-40): the seed writes the next `days` business dates
 * once, so without this a demo's "today" would run empty two weeks after a deploy. Each date in
 * the window from `today` that has no entries yet gets the content file's weekday list; dates the
 * panel already filled are left as they are. Menus or products missing from the venue are skipped.
 * Returns how many entries were written.
 */
export async function extendDailyMenus(
  tx: TenantTx,
  venueId: string,
  content: MenuContent,
  today: string,
): Promise<number> {
  const dailyMenus = content.menus.filter((menu) => menu.daily);
  if (dailyMenus.length === 0) return 0;
  const itemIds = new Map(
    (await tx.select({ id: items.id, slug: items.slug }).from(items)).map((row) => [
      row.slug,
      row.id,
    ]),
  );
  let written = 0;
  for (const menu of dailyMenus) {
    if (!menu.daily) continue;
    const [row] = await tx
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.slug, menu.slug), eq(menus.kind, "daily")));
    if (!row) continue;
    const filled = new Set(
      (
        await tx
          .selectDistinct({ date: dailyMenuEntries.onDate })
          .from(dailyMenuEntries)
          .where(and(eq(dailyMenuEntries.menuId, row.id), gte(dailyMenuEntries.onDate, today)))
      ).map((entry) => entry.date),
    );
    const entries = dailyPlan(menu.daily, today)
      .filter(({ date }) => !filled.has(date))
      .flatMap(({ date, slugs }) =>
        slugs.flatMap((slug, sort) => {
          const itemId = itemIds.get(slug);
          return itemId ? [{ venueId, menuId: row.id, onDate: date, itemId, sort }] : [];
        }),
      );
    if (entries.length > 0) {
      await tx.insert(dailyMenuEntries).values(entries).onConflictDoNothing();
      written += entries.length;
    }
  }
  return written;
}
