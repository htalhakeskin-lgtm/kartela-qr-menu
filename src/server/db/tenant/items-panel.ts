import "server-only";

import { and, asc, eq, inArray, notInArray } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";
import type { PriceUnit } from "@/platform/menu/price";

import type { TenantTx } from "./scope";
import { itemPrices, items, menus, menuSections, sectionItems } from "./tables";

/**
 * Products from the panel (D-24; SCR-105, SCR-106, REQ-024, REQ-005). Inside a venueAction's
 * transaction: row level security keeps every read and write to the acting venue.
 */
export type ItemRow = typeof items.$inferSelect;
export type PriceRow = {
  unit: PriceUnit;
  label: Translated | null;
  amountMinor: number;
  isDefault: boolean;
};

export type ItemListRow = Pick<
  ItemRow,
  "id" | "slug" | "kind" | "name" | "status" | "ingredients" | "energyKcal" | "imageId"
> & { defaultPriceMinor: number | null; sectionIds: string[] };

export async function listItems(tx: TenantTx): Promise<ItemListRow[]> {
  const rows = await tx
    .select({
      id: items.id,
      slug: items.slug,
      kind: items.kind,
      name: items.name,
      status: items.status,
      ingredients: items.ingredients,
      energyKcal: items.energyKcal,
      imageId: items.imageId,
    })
    .from(items)
    .orderBy(asc(items.createdAt));
  const prices = await tx
    .select({
      itemId: itemPrices.itemId,
      amountMinor: itemPrices.amountMinor,
      isDefault: itemPrices.isDefault,
    })
    .from(itemPrices);
  const links = await tx
    .select({ itemId: sectionItems.itemId, sectionId: sectionItems.sectionId })
    .from(sectionItems);
  return rows.map((row) => {
    const own = prices.filter((price) => price.itemId === row.id);
    return {
      ...row,
      defaultPriceMinor: (own.find((price) => price.isDefault) ?? own[0])?.amountMinor ?? null,
      sectionIds: links.filter((link) => link.itemId === row.id).map((link) => link.sectionId),
    };
  });
}

export type SectionChoice = { id: string; name: string; menuName: string; parentId: string | null };

export async function sectionChoices(tx: TenantTx): Promise<SectionChoice[]> {
  const rows = await tx
    .select({
      id: menuSections.id,
      name: menuSections.name,
      parentId: menuSections.parentId,
      menuName: menus.name,
    })
    .from(menuSections)
    .innerJoin(menus, eq(menus.id, menuSections.menuId))
    .orderBy(asc(menus.sort), asc(menuSections.sort));
  return rows.map((row) => ({
    id: row.id,
    name: row.name.tr,
    menuName: row.menuName.tr,
    parentId: row.parentId,
  }));
}

export async function itemDetail(
  tx: TenantTx,
  itemId: string,
): Promise<{ item: ItemRow; prices: PriceRow[]; sectionIds: string[] } | null> {
  const [item] = await tx.select().from(items).where(eq(items.id, itemId)).limit(1);
  if (!item) return null;
  const prices = await tx
    .select({
      unit: itemPrices.unit,
      label: itemPrices.label,
      amountMinor: itemPrices.amountMinor,
      isDefault: itemPrices.isDefault,
    })
    .from(itemPrices)
    .where(eq(itemPrices.itemId, itemId))
    .orderBy(asc(itemPrices.sort));
  const links = await tx
    .select({ sectionId: sectionItems.sectionId })
    .from(sectionItems)
    .where(eq(sectionItems.itemId, itemId));
  return {
    item,
    prices: prices.map((price) => ({ ...price, unit: price.unit as PriceUnit })),
    sectionIds: links.map((link) => link.sectionId),
  };
}

export async function itemSlugTaken(tx: TenantTx, slug: string, except?: string): Promise<boolean> {
  const rows = await tx.select({ id: items.id }).from(items).where(eq(items.slug, slug));
  return rows.some((row) => row.id !== except);
}

export type ItemValues = Pick<
  ItemRow,
  | "kind"
  | "name"
  | "description"
  | "ingredients"
  | "allergens"
  | "mayContain"
  | "diets"
  | "spiceLevel"
  | "energyKcal"
  | "portionG"
  | "volumeMl"
  | "status"
>;

export async function insertItem(
  tx: TenantTx,
  venueId: string,
  slug: string,
  values: ItemValues,
): Promise<string> {
  const [row] = await tx
    .insert(items)
    .values({ venueId, slug, ...values })
    .returning({ id: items.id });
  if (!row) throw new Error("item not written");
  return row.id;
}

/** Optimistic lock: false when someone saved the product meanwhile. */
export async function updateItem(
  tx: TenantTx,
  itemId: string,
  version: number,
  values: ItemValues,
): Promise<boolean> {
  const rows = await tx
    .update(items)
    .set({ ...values, version: version + 1, updatedAt: new Date() })
    .where(and(eq(items.id, itemId), eq(items.version, version)))
    .returning({ id: items.id });
  return rows.length === 1;
}

/** The product's price lines become exactly these, in this order. */
/** A price line whose amount a save changed: the history records it (D-30, REQ-027). */
export type PriceLineChange = { itemPriceId: string; oldMinor: number; newMinor: number };

/**
 * The product's price lines become exactly these. Lines are matched by position and updated in
 * place, so a line keeps its id (price history and bulk undo find it by id, BR-FYT-004); extra
 * lines are added, missing ones removed. Returns the lines whose amount changed.
 */
export async function replacePrices(
  tx: TenantTx,
  venueId: string,
  itemId: string,
  lines: readonly PriceRow[],
): Promise<PriceLineChange[]> {
  const existing = await tx
    .select({ id: itemPrices.id, amountMinor: itemPrices.amountMinor })
    .from(itemPrices)
    .where(eq(itemPrices.itemId, itemId))
    .orderBy(asc(itemPrices.sort), asc(itemPrices.id));
  const extra = existing.slice(lines.length).map((line) => line.id);
  if (extra.length > 0) await tx.delete(itemPrices).where(inArray(itemPrices.id, extra));
  // One default per product (unique index): clear it first, set it again below.
  await tx.update(itemPrices).set({ isDefault: false }).where(eq(itemPrices.itemId, itemId));
  const changes: PriceLineChange[] = [];
  for (const [sort, line] of lines.entries()) {
    const current = existing[sort];
    if (current) {
      await tx
        .update(itemPrices)
        .set({ ...line, sort })
        .where(eq(itemPrices.id, current.id));
      if (current.amountMinor !== line.amountMinor) {
        changes.push({
          itemPriceId: current.id,
          oldMinor: current.amountMinor,
          newMinor: line.amountMinor,
        });
      }
    } else {
      await tx.insert(itemPrices).values({ venueId, itemId, sort, ...line });
    }
  }
  return changes;
}

/** The product is listed in exactly these sections; a new link goes to the section's end. */
export async function setItemSections(
  tx: TenantTx,
  venueId: string,
  itemId: string,
  sectionIds: readonly string[],
): Promise<void> {
  await tx
    .delete(sectionItems)
    .where(
      and(
        eq(sectionItems.itemId, itemId),
        sectionIds.length > 0 ? notInArray(sectionItems.sectionId, [...sectionIds]) : undefined,
      ),
    );
  if (sectionIds.length === 0) return;
  const existing = await tx
    .select({ sectionId: sectionItems.sectionId })
    .from(sectionItems)
    .where(and(eq(sectionItems.itemId, itemId), inArray(sectionItems.sectionId, [...sectionIds])));
  const known = new Set(existing.map((row) => row.sectionId));
  for (const sectionId of sectionIds) {
    if (known.has(sectionId)) continue;
    const peers = await tx
      .select({ id: sectionItems.id })
      .from(sectionItems)
      .where(eq(sectionItems.sectionId, sectionId));
    await tx.insert(sectionItems).values({ venueId, sectionId, itemId, sort: peers.length });
  }
}
