import "server-only";

import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";

import type { TenantTx } from "./scope";
import {
  itemPrices,
  items,
  menus,
  menuSections,
  priceBatches,
  priceChanges,
  sectionItems,
} from "./tables";

/**
 * Prices from the panel (D-30; SCR-113, REQ-027, BR-FYT-003, BR-FYT-004): which lines a bulk rule
 * reaches, writing a batch of changes, the history and the undo of a bulk batch. Inside a
 * venueAction's transaction; row level security limits every query to the venue.
 */
export type PriceSection = {
  id: string;
  name: Translated;
  menuName: Translated;
  parentId: string | null;
  lineCount: number;
};

/** Sections in menu order, each with how many price lines of live products it lists. */
export async function priceSections(tx: TenantTx): Promise<PriceSection[]> {
  const sections = await tx
    .select({
      id: menuSections.id,
      name: menuSections.name,
      menuName: menus.name,
      parentId: menuSections.parentId,
    })
    .from(menuSections)
    .innerJoin(menus, eq(menus.id, menuSections.menuId))
    .orderBy(asc(menus.sort), asc(menus.slug), asc(menuSections.sort));
  const counts = await tx
    .select({ sectionId: sectionItems.sectionId, n: count(itemPrices.id) })
    .from(sectionItems)
    .innerJoin(items, eq(items.id, sectionItems.itemId))
    .innerJoin(itemPrices, eq(itemPrices.itemId, items.id))
    .where(ne(items.status, "archived"))
    .groupBy(sectionItems.sectionId);
  const lines = new Map(counts.map((row) => [row.sectionId, row.n]));
  return sections.map((section) => ({ ...section, lineCount: lines.get(section.id) ?? 0 }));
}

export type PriceLine = {
  id: string;
  itemId: string;
  itemName: Translated;
  unit: string;
  label: Translated | null;
  amountMinor: number;
};

/** The price lines of live products listed in any of these sections, each line once. */
export async function priceLinesIn(
  tx: TenantTx,
  sectionIds: readonly string[],
): Promise<PriceLine[]> {
  if (sectionIds.length === 0) return [];
  const listed = tx
    .selectDistinct({ itemId: sectionItems.itemId })
    .from(sectionItems)
    .where(inArray(sectionItems.sectionId, [...sectionIds]));
  return tx
    .select({
      id: itemPrices.id,
      itemId: items.id,
      itemName: items.name,
      unit: itemPrices.unit,
      label: itemPrices.label,
      amountMinor: itemPrices.amountMinor,
    })
    .from(itemPrices)
    .innerJoin(items, eq(items.id, itemPrices.itemId))
    .where(and(inArray(items.id, listed), ne(items.status, "archived")))
    .orderBy(sql`${items.name}->>'tr'`, asc(itemPrices.sort));
}

export type PriceWrite = {
  itemPriceId: string;
  itemId: string;
  oldMinor: number;
  newMinor: number;
};

export async function insertPriceBatch(
  tx: TenantTx,
  venueId: string,
  batch: {
    kind: "bulk" | "edit" | "revert";
    actorId: string;
    rule?: Record<string, unknown>;
    revertsId?: string;
  },
): Promise<string> {
  const [row] = await tx
    .insert(priceBatches)
    .values({ venueId, ...batch })
    .returning({ id: priceBatches.id });
  if (!row) throw new Error("price batch insert returned no row");
  return row.id;
}

/**
 * Writes the new amounts; a line whose amount is no longer the expected old one (changed since the
 * preview) or that is gone is skipped. The products' versions go up, so an editor open on one of
 * them cannot save its stale prices over these. Returns the writes that were applied.
 */
export async function applyPriceWrites(
  tx: TenantTx,
  venueId: string,
  batchId: string,
  writes: readonly PriceWrite[],
): Promise<PriceWrite[]> {
  const applied: PriceWrite[] = [];
  for (const write of writes) {
    if (write.oldMinor === write.newMinor) continue;
    const rows = await tx
      .update(itemPrices)
      .set({ amountMinor: write.newMinor })
      .where(and(eq(itemPrices.id, write.itemPriceId), eq(itemPrices.amountMinor, write.oldMinor)))
      .returning({ id: itemPrices.id });
    if (rows.length > 0) applied.push(write);
  }
  await recordPriceChanges(tx, venueId, batchId, applied);
  const touched = [...new Set(applied.map((write) => write.itemId))];
  if (touched.length > 0) {
    await tx
      .update(items)
      .set({ version: sql`${items.version} + 1` })
      .where(inArray(items.id, touched));
  }
  return applied;
}

/** History rows for changes already written (the product form writes its own lines). */
export async function recordPriceChanges(
  tx: TenantTx,
  venueId: string,
  batchId: string,
  changes: readonly PriceWrite[],
): Promise<void> {
  if (changes.length === 0) return;
  await tx.insert(priceChanges).values(changes.map((change) => ({ venueId, batchId, ...change })));
}

export type PriceBatchRow = {
  id: string;
  kind: string;
  rule: Record<string, unknown> | null;
  actorId: string | null;
  revertsId: string | null;
  revertedAt: Date | null;
  createdAt: Date;
  changeCount: number;
};

export async function listPriceBatches(tx: TenantTx, limit: number): Promise<PriceBatchRow[]> {
  const rows = await tx
    .select({
      id: priceBatches.id,
      kind: priceBatches.kind,
      rule: priceBatches.rule,
      actorId: priceBatches.actorId,
      revertsId: priceBatches.revertsId,
      revertedAt: priceBatches.revertedAt,
      createdAt: priceBatches.createdAt,
      changeCount: count(priceChanges.id),
    })
    .from(priceBatches)
    .leftJoin(priceChanges, eq(priceChanges.batchId, priceBatches.id))
    .groupBy(priceBatches.id)
    .having(sql`count(${priceChanges.id}) > 0`)
    .orderBy(desc(priceBatches.createdAt), desc(priceBatches.id))
    .limit(limit);
  return rows;
}

export type PriceChangeRow = PriceWrite & {
  itemName: Translated;
  label: Translated | null;
  unit: string | null;
  /** The line's amount now; null when the line was removed. */
  currentMinor: number | null;
};

export async function priceBatchDetail(
  tx: TenantTx,
  batchId: string,
): Promise<{ batch: PriceBatchRow; changes: PriceChangeRow[] } | null> {
  const [batch] = await tx
    .select({
      id: priceBatches.id,
      kind: priceBatches.kind,
      rule: priceBatches.rule,
      actorId: priceBatches.actorId,
      revertsId: priceBatches.revertsId,
      revertedAt: priceBatches.revertedAt,
      createdAt: priceBatches.createdAt,
    })
    .from(priceBatches)
    .where(eq(priceBatches.id, batchId))
    .limit(1);
  if (!batch) return null;
  const changes = await tx
    .select({
      itemPriceId: priceChanges.itemPriceId,
      itemId: priceChanges.itemId,
      oldMinor: priceChanges.oldMinor,
      newMinor: priceChanges.newMinor,
      itemName: items.name,
      label: itemPrices.label,
      unit: itemPrices.unit,
      currentMinor: itemPrices.amountMinor,
    })
    .from(priceChanges)
    .innerJoin(items, eq(items.id, priceChanges.itemId))
    .leftJoin(itemPrices, eq(itemPrices.id, priceChanges.itemPriceId))
    .where(eq(priceChanges.batchId, batchId))
    .orderBy(sql`${items.name}->>'tr'`, asc(priceChanges.id));
  return { batch: { ...batch, changeCount: changes.length }, changes };
}

/** Marks a bulk batch undone; false when it was already undone (a second undo is refused). */
export async function markPriceBatchReverted(tx: TenantTx, batchId: string): Promise<boolean> {
  const rows = await tx
    .update(priceBatches)
    .set({ revertedAt: new Date() })
    .where(
      and(
        eq(priceBatches.id, batchId),
        eq(priceBatches.kind, "bulk"),
        sql`${priceBatches.revertedAt} is null`,
      ),
    )
    .returning({ id: priceBatches.id });
  return rows.length > 0;
}
