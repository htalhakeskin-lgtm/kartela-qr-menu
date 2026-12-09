import "server-only";

import { and, asc, count, eq, inArray, isNull, notInArray } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";

import { newId } from "../columns";
import type { TenantTx } from "./scope";
import { itemOptionGroups, items, optionGroups, optionRules, options } from "./tables";

/**
 * Option groups, their options, the products they are on and the venue-wide compatibility rules
 * about them, from the panel (D-26; SCR-107, REQ-024, BR-SCN-001…003). Inside a venueAction's
 * transaction; row level security limits every query to the venue.
 */
export type PanelGroupRow = {
  id: string;
  key: string;
  name: Translated;
  minSelect: number;
  maxSelect: number;
  optionCount: number;
  itemCount: number;
};

export async function listOptionGroups(tx: TenantTx): Promise<PanelGroupRow[]> {
  const groups = await tx
    .select({
      id: optionGroups.id,
      key: optionGroups.key,
      name: optionGroups.name,
      minSelect: optionGroups.minSelect,
      maxSelect: optionGroups.maxSelect,
    })
    .from(optionGroups)
    .orderBy(asc(optionGroups.sort), asc(optionGroups.key));
  const optionCounts = await tx
    .select({ groupId: options.groupId, n: count() })
    .from(options)
    .groupBy(options.groupId);
  const itemCounts = await tx
    .select({ groupId: itemOptionGroups.groupId, n: count() })
    .from(itemOptionGroups)
    .groupBy(itemOptionGroups.groupId);
  const optionsOf = new Map(optionCounts.map((row) => [row.groupId, row.n]));
  const itemsOf = new Map(itemCounts.map((row) => [row.groupId, row.n]));
  return groups.map((group) => ({
    ...group,
    optionCount: optionsOf.get(group.id) ?? 0,
    itemCount: itemsOf.get(group.id) ?? 0,
  }));
}

export type PanelOption = {
  id: string;
  key: string;
  name: Translated;
  priceDeltaMinor: number;
  allergens: string[];
  dietsRemoved: string[];
  isDefault: boolean;
  available: boolean;
};

export type PanelRule = {
  id: string;
  whenOptionId: string;
  effect: string;
  targetOptionId: string | null;
  targetGroupId: string | null;
  message: Translated | null;
};

export type PanelGroupDetail = {
  group: { id: string; key: string; name: Translated; minSelect: number; maxSelect: number };
  options: PanelOption[];
  itemIds: string[];
  /** Venue-wide rules (no product) whose "when" option is in this group. */
  rules: PanelRule[];
};

export async function optionGroupDetail(
  tx: TenantTx,
  groupId: string,
): Promise<PanelGroupDetail | null> {
  const [group] = await tx
    .select({
      id: optionGroups.id,
      key: optionGroups.key,
      name: optionGroups.name,
      minSelect: optionGroups.minSelect,
      maxSelect: optionGroups.maxSelect,
    })
    .from(optionGroups)
    .where(eq(optionGroups.id, groupId))
    .limit(1);
  if (!group) return null;
  const optionRows = await tx
    .select({
      id: options.id,
      key: options.key,
      name: options.name,
      priceDeltaMinor: options.priceDeltaMinor,
      allergens: options.allergens,
      dietsRemoved: options.dietsRemoved,
      isDefault: options.isDefault,
      available: options.available,
    })
    .from(options)
    .where(eq(options.groupId, groupId))
    .orderBy(asc(options.sort), asc(options.id));
  const links = await tx
    .select({ itemId: itemOptionGroups.itemId })
    .from(itemOptionGroups)
    .where(eq(itemOptionGroups.groupId, groupId));
  const optionIds = optionRows.map((row) => row.id);
  const rules =
    optionIds.length === 0
      ? []
      : await tx
          .select({
            id: optionRules.id,
            whenOptionId: optionRules.whenOptionId,
            effect: optionRules.effect,
            targetOptionId: optionRules.targetOptionId,
            targetGroupId: optionRules.targetGroupId,
            message: optionRules.message,
          })
          .from(optionRules)
          .where(and(isNull(optionRules.itemId), inArray(optionRules.whenOptionId, optionIds)))
          .orderBy(asc(optionRules.createdAt), asc(optionRules.id));
  return { group, options: optionRows, itemIds: links.map((row) => row.itemId), rules };
}

/** Every option of the venue with its group's name: the targets a rule can point at. */
export async function optionTargets(
  tx: TenantTx,
): Promise<{ id: string; groupId: string; groupName: string; name: string }[]> {
  const rows = await tx
    .select({
      id: options.id,
      groupId: options.groupId,
      groupName: optionGroups.name,
      name: options.name,
    })
    .from(options)
    .innerJoin(optionGroups, eq(optionGroups.id, options.groupId))
    .orderBy(asc(optionGroups.sort), asc(optionGroups.key), asc(options.sort));
  return rows.map((row) => ({ ...row, groupName: row.groupName.tr, name: row.name.tr }));
}

export async function optionGroupKeyTaken(tx: TenantTx, key: string): Promise<boolean> {
  const rows = await tx
    .select({ id: optionGroups.id })
    .from(optionGroups)
    .where(eq(optionGroups.key, key));
  return rows.length > 0;
}

export type GroupValues = { name: Translated; minSelect: number; maxSelect: number };

export async function insertOptionGroup(
  tx: TenantTx,
  venueId: string,
  key: string,
  values: GroupValues,
): Promise<string> {
  const id = newId();
  const [last] = await tx.select({ n: count() }).from(optionGroups);
  await tx.insert(optionGroups).values({ id, venueId, key, sort: last?.n ?? 0, ...values });
  return id;
}

export async function updateOptionGroup(
  tx: TenantTx,
  groupId: string,
  values: GroupValues,
): Promise<void> {
  await tx
    .update(optionGroups)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(optionGroups.id, groupId));
}

export async function deleteOptionGroup(tx: TenantTx, groupId: string): Promise<void> {
  await tx.delete(optionGroups).where(eq(optionGroups.id, groupId));
}

export type OptionValues = {
  /** Present for an option that already exists: its id (and rules) stay. */
  id: string | null;
  key: string;
  name: Translated;
  priceDeltaMinor: number;
  allergens: string[];
  dietsRemoved: string[];
  isDefault: boolean;
  available: boolean;
};

/**
 * The group's options as the form lists them: existing ones updated in place (rules that point
 * at them stay), new ones inserted, the ones left out deleted (their rules go with them).
 */
export async function replaceGroupOptions(
  tx: TenantTx,
  venueId: string,
  groupId: string,
  rows: OptionValues[],
): Promise<void> {
  const kept = rows.flatMap((row) => (row.id ? [row.id] : []));
  await tx
    .delete(options)
    .where(
      kept.length > 0
        ? and(eq(options.groupId, groupId), notInArray(options.id, kept))
        : eq(options.groupId, groupId),
    );
  // Keys move through temporary values first: two options may swap keys in one save.
  for (const id of kept) {
    await tx
      .update(options)
      .set({ key: `~${id}` })
      .where(and(eq(options.id, id), eq(options.groupId, groupId)));
  }
  for (const [sort, row] of rows.entries()) {
    const values = {
      key: row.key,
      name: row.name,
      priceDeltaMinor: row.priceDeltaMinor,
      allergens: row.allergens,
      dietsRemoved: row.dietsRemoved,
      isDefault: row.isDefault,
      available: row.available,
      sort,
    };
    if (row.id) {
      await tx
        .update(options)
        .set({ ...values, updatedAt: new Date() })
        .where(and(eq(options.id, row.id), eq(options.groupId, groupId)));
    } else {
      await tx.insert(options).values({ venueId, groupId, ...values });
    }
  }
}

/** The products the group is on; links that stay keep their limit overrides and price lines. */
export async function setGroupItems(
  tx: TenantTx,
  venueId: string,
  groupId: string,
  itemIds: string[],
): Promise<void> {
  await tx
    .delete(itemOptionGroups)
    .where(
      itemIds.length > 0
        ? and(eq(itemOptionGroups.groupId, groupId), notInArray(itemOptionGroups.itemId, itemIds))
        : eq(itemOptionGroups.groupId, groupId),
    );
  if (itemIds.length === 0) return;
  const existing = await tx
    .select({ itemId: itemOptionGroups.itemId })
    .from(itemOptionGroups)
    .where(eq(itemOptionGroups.groupId, groupId));
  const linked = new Set(existing.map((row) => row.itemId));
  const added = itemIds.filter((id) => !linked.has(id));
  if (added.length === 0) return;
  const counts = await tx
    .select({ itemId: itemOptionGroups.itemId, n: count() })
    .from(itemOptionGroups)
    .where(inArray(itemOptionGroups.itemId, added))
    .groupBy(itemOptionGroups.itemId);
  const after = new Map(counts.map((row) => [row.itemId, row.n]));
  await tx
    .insert(itemOptionGroups)
    .values(added.map((itemId) => ({ venueId, itemId, groupId, sort: after.get(itemId) ?? 0 })));
}

export type RuleValues = {
  whenOptionId: string;
  effect: "excludes" | "requires";
  targetOptionId: string | null;
  targetGroupId: string | null;
  message: Translated | null;
};

/** Replaces the venue-wide rules whose "when" option is in the group. */
export async function replaceGroupRules(
  tx: TenantTx,
  venueId: string,
  groupId: string,
  rules: RuleValues[],
): Promise<void> {
  const optionRows = await tx
    .select({ id: options.id })
    .from(options)
    .where(eq(options.groupId, groupId));
  const optionIds = optionRows.map((row) => row.id);
  if (optionIds.length > 0) {
    await tx
      .delete(optionRules)
      .where(and(isNull(optionRules.itemId), inArray(optionRules.whenOptionId, optionIds)));
  }
  if (rules.length > 0) {
    await tx.insert(optionRules).values(rules.map((rule) => ({ venueId, itemId: null, ...rule })));
  }
}

/** The ids among these that are options / groups of the venue. */
export async function knownOptionIds(tx: TenantTx, ids: readonly string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await tx
    .select({ id: options.id })
    .from(options)
    .where(inArray(options.id, [...ids]));
  return new Set(rows.map((row) => row.id));
}

export async function knownGroupIds(tx: TenantTx, ids: readonly string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await tx
    .select({ id: optionGroups.id })
    .from(optionGroups)
    .where(inArray(optionGroups.id, [...ids]));
  return new Set(rows.map((row) => row.id));
}

/** Product names for the "on these products" list (archived ones left out). */
export async function itemChoices(tx: TenantTx): Promise<{ id: string; name: string }[]> {
  const rows = await tx
    .select({ id: items.id, name: items.name, status: items.status })
    .from(items)
    .orderBy(asc(items.slug));
  return rows
    .filter((row) => row.status !== "archived")
    .map((row) => ({ id: row.id, name: row.name.tr }));
}
