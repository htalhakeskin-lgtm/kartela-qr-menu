import "server-only";

import { and, asc, count, eq, isNull, type SQL } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";
import type { MenuSchedule, OutsideWindow } from "@/platform/menu/schedule";
import type { MenuKind } from "@/platform/menu/vocabulary";

import type { TenantTx } from "./scope";
import { menus, menuSections, sectionItems } from "./tables";

/**
 * Menus and sections from the panel (D-23; SCR-103, SCR-104, REQ-024). Inside a venueAction's
 * transaction: row level security keeps reads and writes to the acting venue. Sections nest one
 * level (plan §9); order is the `sort` column, moved by swapping with the neighbour.
 */
export type PanelMenu = {
  id: string;
  slug: string;
  name: Translated;
  kind: MenuKind;
  schedule: MenuSchedule | null;
  outsideWindow: OutsideWindow;
  access: "public" | "password";
  /** Whether a password is set; the hash itself never leaves the server module. */
  hasPassword: boolean;
  contexts: string[];
  version: number;
  sections: number;
};

export async function listMenus(tx: TenantTx): Promise<PanelMenu[]> {
  const rows = await tx
    .select({
      id: menus.id,
      slug: menus.slug,
      name: menus.name,
      kind: menus.kind,
      schedule: menus.schedule,
      outsideWindow: menus.outsideWindow,
      access: menus.access,
      passwordHash: menus.passwordHash,
      contexts: menus.contexts,
      version: menus.version,
    })
    .from(menus)
    .orderBy(asc(menus.sort), asc(menus.createdAt));
  const counts = await tx
    .select({ menuId: menuSections.menuId, n: count() })
    .from(menuSections)
    .groupBy(menuSections.menuId);
  return rows.map(({ passwordHash, ...row }) => ({
    ...row,
    access: row.access === "password" ? "password" : "public",
    hasPassword: passwordHash !== null,
    kind: row.kind as MenuKind,
    outsideWindow: row.outsideWindow === "hide" ? "hide" : "dim",
    sections: counts.find((entry) => entry.menuId === row.id)?.n ?? 0,
  }));
}

export type PanelSection = {
  id: string;
  parentId: string | null;
  name: Translated;
  description: Translated | null;
  items: number;
};

export async function menuSectionsOf(tx: TenantTx, menuId: string): Promise<PanelSection[]> {
  const rows = await tx
    .select({
      id: menuSections.id,
      parentId: menuSections.parentId,
      name: menuSections.name,
      description: menuSections.description,
    })
    .from(menuSections)
    .where(eq(menuSections.menuId, menuId))
    .orderBy(asc(menuSections.sort), asc(menuSections.createdAt));
  const counts = await tx
    .select({ sectionId: sectionItems.sectionId, n: count() })
    .from(sectionItems)
    .groupBy(sectionItems.sectionId);
  return rows.map((row) => ({
    ...row,
    items: counts.find((entry) => entry.sectionId === row.id)?.n ?? 0,
  }));
}

export async function menuSlugTaken(tx: TenantTx, slug: string, except?: string): Promise<boolean> {
  const rows = await tx.select({ id: menus.id }).from(menus).where(eq(menus.slug, slug));
  return rows.some((row) => row.id !== except);
}

export type MenuValues = {
  name: Translated;
  kind: MenuKind;
  schedule: MenuSchedule | null;
  outsideWindow: OutsideWindow;
  access: "public" | "password";
  contexts: string[];
  /** A new hash; null clears it (public menu); undefined keeps the stored one. */
  passwordHash?: string | null;
};

export async function insertMenu(
  tx: TenantTx,
  venueId: string,
  slug: string,
  values: MenuValues,
): Promise<string> {
  const [last] = await tx.select({ n: count() }).from(menus);
  const [row] = await tx
    .insert(menus)
    .values({ venueId, slug, ...values, sort: last?.n ?? 0 })
    .returning({ id: menus.id });
  if (!row) throw new Error("menu not written");
  return row.id;
}

/** Optimistic lock (05-sunucu-ve-api §6): false when someone changed the menu meanwhile. */
export async function updateMenu(
  tx: TenantTx,
  menuId: string,
  version: number,
  values: MenuValues,
): Promise<boolean> {
  const rows = await tx
    .update(menus)
    .set({ ...values, version: version + 1, updatedAt: new Date() })
    .where(and(eq(menus.id, menuId), eq(menus.version, version)))
    .returning({ id: menus.id });
  return rows.length === 1;
}

export async function deleteMenu(tx: TenantTx, menuId: string): Promise<boolean> {
  const rows = await tx.delete(menus).where(eq(menus.id, menuId)).returning({ id: menus.id });
  return rows.length === 1;
}

/** Swaps the sort of a row with its neighbour among siblings; false at either end. */
async function swap(
  tx: TenantTx,
  table: typeof menus | typeof menuSections,
  siblings: SQL | undefined,
  id: string,
  direction: "up" | "down",
): Promise<boolean> {
  const rows = (await tx
    .select({ id: table.id, sort: table.sort })
    .from(table as typeof menus)
    .where(siblings)
    .orderBy(asc(table.sort), asc(table.createdAt))) as { id: string; sort: number }[];
  const index = rows.findIndex((row) => row.id === id);
  const other = rows[index + (direction === "up" ? -1 : 1)];
  if (index < 0 || !other) return false;
  // Rewrite the whole sibling order so equal sort values (seeded zeros) become distinct.
  const order = rows.map((row) => row.id);
  order[index] = other.id;
  order[index + (direction === "up" ? -1 : 1)] = id;
  for (const [sort, rowId] of order.entries()) {
    await tx
      .update(table as typeof menus)
      .set({ sort })
      .where(eq(table.id, rowId));
  }
  return true;
}

export function moveMenu(tx: TenantTx, menuId: string, direction: "up" | "down") {
  return swap(tx, menus, undefined, menuId, direction);
}

export async function sectionOf(
  tx: TenantTx,
  sectionId: string,
): Promise<{ id: string; menuId: string; parentId: string | null } | null> {
  const [row] = await tx
    .select({ id: menuSections.id, menuId: menuSections.menuId, parentId: menuSections.parentId })
    .from(menuSections)
    .where(eq(menuSections.id, sectionId))
    .limit(1);
  return row ?? null;
}

export async function moveSection(
  tx: TenantTx,
  section: { id: string; menuId: string; parentId: string | null },
  direction: "up" | "down",
) {
  const siblings = and(
    eq(menuSections.menuId, section.menuId),
    section.parentId ? eq(menuSections.parentId, section.parentId) : isNull(menuSections.parentId),
  );
  return swap(tx, menuSections, siblings, section.id, direction);
}

export async function insertSection(
  tx: TenantTx,
  venueId: string,
  menuId: string,
  parentId: string | null,
  name: Translated,
): Promise<string> {
  const [last] = await tx
    .select({ n: count() })
    .from(menuSections)
    .where(eq(menuSections.menuId, menuId));
  const [row] = await tx
    .insert(menuSections)
    .values({ venueId, menuId, parentId, name, sort: last?.n ?? 0 })
    .returning({ id: menuSections.id });
  if (!row) throw new Error("section not written");
  return row.id;
}

export async function updateSection(
  tx: TenantTx,
  sectionId: string,
  values: { name: Translated; description: Translated | null },
) {
  await tx
    .update(menuSections)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(menuSections.id, sectionId));
}

export async function deleteSection(tx: TenantTx, sectionId: string) {
  await tx.delete(menuSections).where(eq(menuSections.id, sectionId));
}
