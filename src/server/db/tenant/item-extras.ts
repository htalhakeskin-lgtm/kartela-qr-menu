import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";

import type { TenantTx } from "./scope";
import { itemRelations, items, mediaAssets, setComponents, tastingCourses } from "./tables";

/**
 * A product's photo and relations from the panel (D-25; REQ-024, REQ-009, BR-ILS-001): the photo
 * from the venue's media, "Yanına" pairings and suggestions, a set's components, a tasting menu's
 * courses. Inside a venueAction's transaction; every list is replaced as a whole.
 */
export type MediaChoice = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  focalX: number;
  focalY: number;
};

export async function mediaChoices(tx: TenantTx): Promise<MediaChoice[]> {
  const rows = await tx
    .select({
      id: mediaAssets.id,
      url: mediaAssets.url,
      width: mediaAssets.width,
      height: mediaAssets.height,
      alt: mediaAssets.alt,
      focalX: mediaAssets.focalX,
      focalY: mediaAssets.focalY,
    })
    .from(mediaAssets)
    .orderBy(asc(mediaAssets.createdAt));
  return rows.map((row) => ({ ...row, alt: row.alt.tr }));
}

export type ItemExtras = {
  imageId: string | null;
  pairings: string[];
  suggestions: string[];
  components: { itemId: string; qty: number }[];
  courses: { no: number; title: string; itemId: string | null; description: string }[];
};

export async function itemExtras(tx: TenantTx, itemId: string): Promise<ItemExtras | null> {
  const [item] = await tx
    .select({ imageId: items.imageId })
    .from(items)
    .where(eq(items.id, itemId))
    .limit(1);
  if (!item) return null;
  const relations = await tx
    .select({ toItemId: itemRelations.toItemId, kind: itemRelations.kind })
    .from(itemRelations)
    .where(eq(itemRelations.fromItemId, itemId))
    .orderBy(asc(itemRelations.sort));
  const components = await tx
    .select({ itemId: setComponents.componentItemId, qty: setComponents.qty })
    .from(setComponents)
    .where(eq(setComponents.setItemId, itemId))
    .orderBy(asc(setComponents.sort));
  const courses = await tx
    .select({
      no: tastingCourses.courseNo,
      title: tastingCourses.title,
      itemId: tastingCourses.itemId,
      description: tastingCourses.description,
    })
    .from(tastingCourses)
    .where(eq(tastingCourses.tastingItemId, itemId))
    .orderBy(asc(tastingCourses.courseNo));
  return {
    imageId: item.imageId,
    pairings: relations.filter((row) => row.kind === "pairing").map((row) => row.toItemId),
    suggestions: relations.filter((row) => row.kind === "suggestion").map((row) => row.toItemId),
    components,
    courses: courses.map((row) => ({
      no: row.no,
      title: row.title.tr,
      itemId: row.itemId,
      description: row.description?.tr ?? "",
    })),
  };
}

/** The ids among these that are products of the venue (row level security limits the query). */
export async function knownItemIds(tx: TenantTx, ids: readonly string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await tx
    .select({ id: items.id })
    .from(items)
    .where(inArray(items.id, [...ids]));
  return new Set(rows.map((row) => row.id));
}

export async function knownMediaId(tx: TenantTx, id: string): Promise<boolean> {
  const rows = await tx
    .select({ id: mediaAssets.id })
    .from(mediaAssets)
    .where(eq(mediaAssets.id, id));
  return rows.length === 1;
}

export type ExtrasValues = {
  imageId: string | null;
  pairings: string[];
  suggestions: string[];
  components: { itemId: string; qty: number }[];
  courses: {
    no: number;
    title: Translated;
    itemId: string | null;
    description: Translated | null;
  }[];
};

export async function saveItemExtrasRows(
  tx: TenantTx,
  venueId: string,
  itemId: string,
  values: ExtrasValues,
): Promise<void> {
  await tx
    .update(items)
    .set({ imageId: values.imageId, updatedAt: new Date() })
    .where(eq(items.id, itemId));

  await tx.delete(itemRelations).where(eq(itemRelations.fromItemId, itemId));
  const relations = [
    ...values.pairings.map((toItemId, sort) => ({ toItemId, kind: "pairing", sort })),
    ...values.suggestions.map((toItemId, sort) => ({ toItemId, kind: "suggestion", sort })),
  ];
  if (relations.length > 0) {
    await tx
      .insert(itemRelations)
      .values(relations.map((row) => ({ venueId, fromItemId: itemId, ...row })));
  }

  await tx.delete(setComponents).where(eq(setComponents.setItemId, itemId));
  if (values.components.length > 0) {
    await tx.insert(setComponents).values(
      values.components.map((row, sort) => ({
        venueId,
        setItemId: itemId,
        componentItemId: row.itemId,
        qty: row.qty,
        sort,
      })),
    );
  }

  await tx.delete(tastingCourses).where(and(eq(tastingCourses.tastingItemId, itemId)));
  if (values.courses.length > 0) {
    await tx.insert(tastingCourses).values(
      values.courses.map((row) => ({
        venueId,
        tastingItemId: itemId,
        courseNo: row.no,
        title: row.title,
        itemId: row.itemId,
        description: row.description,
      })),
    );
  }
}
