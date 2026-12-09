import "server-only";

import { arrayContains, asc, count, desc, eq, or } from "drizzle-orm";

import type { Translated } from "@/platform/i18n/fallback";

import type { TenantTx } from "./scope";
import { items, mediaAssets, stories } from "./tables";

/**
 * The venue's image register from the panel (D-28; SCR-111, REQ-025, BR-MDY-001): stock photos and
 * uploads, their alt text per language and focal point; an upload's row is written after its
 * files are stored. Inside a venueAction's transaction; row level security limits every query.
 */
export type PanelMedia = {
  id: string;
  key: string;
  source: string;
  url: string;
  width: number;
  height: number;
  alt: Translated;
  focalX: number;
  focalY: number;
  photographer: string | null;
  variants: Record<string, unknown> | null;
  createdAt: Date;
};

const columns = {
  id: mediaAssets.id,
  key: mediaAssets.key,
  source: mediaAssets.source,
  url: mediaAssets.url,
  width: mediaAssets.width,
  height: mediaAssets.height,
  alt: mediaAssets.alt,
  focalX: mediaAssets.focalX,
  focalY: mediaAssets.focalY,
  photographer: mediaAssets.photographer,
  variants: mediaAssets.variants,
  createdAt: mediaAssets.createdAt,
};

/** Newest first: a fresh upload is at the top of the grid. */
export async function listMedia(tx: TenantTx): Promise<PanelMedia[]> {
  return tx
    .select(columns)
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt), asc(mediaAssets.key));
}

export async function mediaDetail(tx: TenantTx, id: string): Promise<PanelMedia | null> {
  const [row] = await tx.select(columns).from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
  return row ?? null;
}

/** Where a photo is used: product photos, story covers and galleries. */
export async function mediaUsage(tx: TenantTx, id: string): Promise<number> {
  const [products] = await tx.select({ n: count() }).from(items).where(eq(items.imageId, id));
  const [storyRows] = await tx
    .select({ n: count() })
    .from(stories)
    .where(or(eq(stories.coverId, id), arrayContains(stories.galleryIds, [id])));
  return (products?.n ?? 0) + (storyRows?.n ?? 0);
}

export type UploadRow = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: Translated;
  variants: Record<string, unknown>;
};

export async function insertUpload(tx: TenantTx, venueId: string, row: UploadRow): Promise<void> {
  await tx.insert(mediaAssets).values({
    ...row,
    venueId,
    key: `upload-${row.id}`,
    source: "upload",
    license: "Mekânın kendi fotoğrafı",
  });
}

export async function updateMedia(
  tx: TenantTx,
  id: string,
  values: { alt: Translated; focalX: number; focalY: number },
): Promise<void> {
  await tx
    .update(mediaAssets)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(mediaAssets.id, id));
}

export async function deleteMedia(tx: TenantTx, id: string): Promise<void> {
  await tx.delete(mediaAssets).where(eq(mediaAssets.id, id));
}
