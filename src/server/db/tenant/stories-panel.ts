import "server-only";

import { and, asc, count, eq, inArray, ne, notInArray } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";

import type { TenantTx } from "./scope";
import { mediaAssets, stories, storyItems } from "./tables";

/**
 * Keşfet stories from the panel (D-27; SCR-110, REQ-025): list, editor, products, order. Inside a
 * venueAction's transaction; row level security limits every query to the venue. Saves are
 * versioned (a second editor's save is refused, not merged).
 */
export type PanelStoryRow = {
  id: string;
  slug: string;
  kind: string;
  collection: string | null;
  chapterNo: number | null;
  title: Translated;
  status: string;
  coverId: string | null;
  itemCount: number;
};

export async function listStories(tx: TenantTx): Promise<PanelStoryRow[]> {
  const rows = await tx
    .select({
      id: stories.id,
      slug: stories.slug,
      kind: stories.kind,
      collection: stories.collection,
      chapterNo: stories.chapterNo,
      title: stories.title,
      status: stories.status,
      coverId: stories.coverId,
    })
    .from(stories)
    .orderBy(asc(stories.sort), asc(stories.slug));
  const counts = await tx
    .select({ storyId: storyItems.storyId, n: count() })
    .from(storyItems)
    .groupBy(storyItems.storyId);
  const itemsOf = new Map(counts.map((row) => [row.storyId, row.n]));
  return rows.map((row) => ({ ...row, itemCount: itemsOf.get(row.id) ?? 0 }));
}

export type StoryValues = {
  kind: string;
  status: string;
  collection: string | null;
  chapterNo: number | null;
  title: Translated;
  summary: Translated | null;
  bodyMd: Translated;
  coverId: string | null;
  galleryIds: string[];
};

export type PanelStoryDetail = StoryValues & {
  id: string;
  slug: string;
  version: number;
  itemIds: string[];
};

export async function storyDetail(tx: TenantTx, storyId: string): Promise<PanelStoryDetail | null> {
  const [row] = await tx
    .select({
      id: stories.id,
      slug: stories.slug,
      version: stories.version,
      kind: stories.kind,
      status: stories.status,
      collection: stories.collection,
      chapterNo: stories.chapterNo,
      title: stories.title,
      summary: stories.summary,
      bodyMd: stories.bodyMd,
      coverId: stories.coverId,
      galleryIds: stories.galleryIds,
    })
    .from(stories)
    .where(eq(stories.id, storyId))
    .limit(1);
  if (!row) return null;
  const links = await tx
    .select({ itemId: storyItems.itemId })
    .from(storyItems)
    .where(eq(storyItems.storyId, storyId))
    .orderBy(asc(storyItems.sort));
  return { ...row, itemIds: links.map((link) => link.itemId) };
}

export async function storySlugTaken(tx: TenantTx, slug: string): Promise<boolean> {
  const rows = await tx.select({ id: stories.id }).from(stories).where(eq(stories.slug, slug));
  return rows.length > 0;
}

/** Another story already holds this stop of the collection (the unique index would refuse it). */
export async function storyStopTaken(
  tx: TenantTx,
  collection: string,
  chapterNo: number,
  exceptId: string | null,
): Promise<boolean> {
  const rows = await tx
    .select({ id: stories.id })
    .from(stories)
    .where(
      and(
        eq(stories.collection, collection),
        eq(stories.chapterNo, chapterNo),
        exceptId ? ne(stories.id, exceptId) : undefined,
      ),
    );
  return rows.length > 0;
}

export async function insertStory(
  tx: TenantTx,
  venueId: string,
  slug: string,
  values: StoryValues,
): Promise<string> {
  const [last] = await tx.select({ n: count() }).from(stories);
  const [row] = await tx
    .insert(stories)
    .values({ venueId, slug, sort: last?.n ?? 0, ...values })
    .returning({ id: stories.id });
  if (!row) throw new Error("Story insert returned nothing");
  return row.id;
}

/** False when the story changed since the form was opened (version lock). */
export async function updateStory(
  tx: TenantTx,
  storyId: string,
  version: number,
  values: StoryValues,
): Promise<boolean> {
  const rows = await tx
    .update(stories)
    .set({ ...values, version: version + 1, updatedAt: new Date() })
    .where(and(eq(stories.id, storyId), eq(stories.version, version)))
    .returning({ id: stories.id });
  return rows.length === 1;
}

export async function deleteStory(tx: TenantTx, storyId: string): Promise<void> {
  await tx.delete(stories).where(eq(stories.id, storyId));
}

export async function setStoryItems(
  tx: TenantTx,
  venueId: string,
  storyId: string,
  itemIds: string[],
): Promise<void> {
  await tx
    .delete(storyItems)
    .where(
      itemIds.length > 0
        ? and(eq(storyItems.storyId, storyId), notInArray(storyItems.itemId, itemIds))
        : eq(storyItems.storyId, storyId),
    );
  for (const [sort, itemId] of itemIds.entries()) {
    const updated = await tx
      .update(storyItems)
      .set({ sort })
      .where(and(eq(storyItems.storyId, storyId), eq(storyItems.itemId, itemId)))
      .returning({ id: storyItems.id });
    if (updated.length === 0)
      await tx.insert(storyItems).values({ venueId, storyId, itemId, sort });
  }
}

/** One step up or down in the Keşfet order; the list is renumbered 0…n-1. */
export async function moveStory(
  tx: TenantTx,
  storyId: string,
  direction: "up" | "down",
): Promise<boolean> {
  const rows = await tx
    .select({ id: stories.id })
    .from(stories)
    .orderBy(asc(stories.sort), asc(stories.slug));
  const index = rows.findIndex((row) => row.id === storyId);
  const swap = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swap < 0 || swap >= rows.length) return false;
  const order = rows.map((row) => row.id);
  [order[index], order[swap]] = [order[swap] as string, order[index] as string];
  for (const [sort, id] of order.entries()) {
    await tx.update(stories).set({ sort }).where(eq(stories.id, id));
  }
  return true;
}

/** The ids among these that are photos of the venue. */
export async function knownMediaIds(tx: TenantTx, ids: readonly string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await tx
    .select({ id: mediaAssets.id })
    .from(mediaAssets)
    .where(inArray(mediaAssets.id, [...ids]));
  return new Set(rows.map((row) => row.id));
}
