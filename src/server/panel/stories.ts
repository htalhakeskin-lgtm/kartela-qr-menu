import "server-only";

import { z } from "zod";

import { fail, type FieldErrors, ok } from "@/lib/result";
import { slugify } from "@/lib/text";
import { STORY_KINDS, type StoryKind } from "@/platform/menu/vocabulary";
import { venueAction, type VenueContext } from "@/server/action";
import {
  deleteStory,
  insertStory,
  itemChoices,
  knownItemIds,
  knownMediaIds,
  listStories,
  mediaChoices,
  moveStory,
  recordAudit,
  setStoryItems,
  storyDetail,
  storySlugTaken,
  storyStopTaken,
  type StoryValues,
  updateStory,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import { translatedField } from "./form-text";

/**
 * SCR-110 (D-27; REQ-025): Keşfet stories — title, summary and Markdown body per language, kind,
 * the collection and stop number of a series (a brewing guide's steps), cover and gallery from the
 * venue's photos, the products a story is about, the Keşfet order.
 */
export const STORY_KIND_LABELS: Record<StoryKind, string> = {
  item_story: "Ürün hikâyesi",
  chef_note: "Şefin notu",
  supplier: "Tedarikçi",
  chapter: "Dizinin bölümü",
  guide: "Rehber durağı",
};
export const STORY_STATUS_LABELS: Record<string, string> = {
  published: "Yayında",
  draft: "Taslak",
  archived: "Arşivde",
};
export const MAX_GALLERY = 12;
export const MAX_STORY_ITEMS = 8;
export const BODY_MAX = 20_000;

export async function storiesView(venueId: string) {
  return withVenue(venueId, (tx) => listStories(tx));
}

export async function storyEditView(venueId: string, storyId: string | null) {
  return withVenue(venueId, async (tx) => ({
    detail: storyId ? await storyDetail(tx, storyId) : null,
    media: await mediaChoices(tx),
    products: await itemChoices(tx),
  }));
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : typeof value === "string" && value
      ? [value]
      : [];
const isId = (value: string) => z.uuid().safeParse(value).success;
const COLLECTION = /^[a-z0-9ğüşıöç-]{1,40}$/;

/** The story form into stored values; errors name the form's inputs. */
export function parseStoryForm(fields: Record<string, unknown>): {
  values: (StoryValues & { itemIds: string[] }) | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const title = translatedField(fields, "baslik", errors, { required: true, max: 120 });
  const summary = translatedField(fields, "ozet", errors, { required: false, max: 240 });
  const body = translatedField(fields, "metin", errors, { required: true, max: BODY_MAX });
  const kind = STORY_KINDS.find((entry) => entry === fields.tur) ?? "item_story";
  const status = ["published", "draft", "archived"].includes(text(fields.durum))
    ? text(fields.durum)
    : "draft";

  const collectionText = text(fields.dizi);
  const collection = collectionText ? slugify(collectionText) : null;
  if (collectionText && (!collection || !COLLECTION.test(collection))) {
    errors.dizi = ["Kısa bir ad yazın: harf, rakam ve tire (en çok 40)."];
  }
  const stopText = text(fields.durak);
  let chapterNo: number | null = null;
  if (stopText) {
    chapterNo = /^\d{1,2}$/.test(stopText) ? Number.parseInt(stopText, 10) : 0;
    if (chapterNo < 1) errors.durak = ["1 ile 99 arasında bir numara girin."];
    else if (!collection) errors.durak = ["Durak numarası bir diziye bağlıdır; dizi adını yazın."];
  }

  const cover = text(fields.kapak);
  const galleryIds = [...new Set(list(fields.galeri).filter(isId))];
  if (galleryIds.length > MAX_GALLERY) errors.galeri = [`En çok ${String(MAX_GALLERY)} fotoğraf.`];
  const itemIds = [...new Set(list(fields.urun).filter(isId))];
  if (itemIds.length > MAX_STORY_ITEMS) errors.urun = [`En çok ${String(MAX_STORY_ITEMS)} ürün.`];

  if (!title || !body || Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      kind,
      status,
      collection,
      chapterNo,
      title,
      summary: summary ?? null,
      bodyMd: body,
      coverId: isId(cover) ? cover : null,
      galleryIds,
      itemIds,
    },
    errors,
  };
}

const write = { permission: "content.edit" as const, refresh: ["stories", "menu"] as const };

function audit(
  ctx: VenueContext,
  action: string,
  entityId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "story",
    entityId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

/** Photos and products from the form are kept only when they are the venue's. */
async function checked(ctx: VenueContext, values: StoryValues & { itemIds: string[] }) {
  const photos = await knownMediaIds(ctx.tx, [
    ...(values.coverId ? [values.coverId] : []),
    ...values.galleryIds,
  ]);
  const products = await knownItemIds(ctx.tx, values.itemIds);
  const { itemIds, ...story } = values;
  return {
    story: {
      ...story,
      coverId: values.coverId && photos.has(values.coverId) ? values.coverId : null,
      galleryIds: values.galleryIds.filter((id) => photos.has(id)),
    },
    itemIds: itemIds.filter((id) => products.has(id)),
  };
}

export const createStory = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseStoryForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    if (
      values.collection &&
      values.chapterNo &&
      (await storyStopTaken(ctx.tx, values.collection, values.chapterNo, null))
    ) {
      return fail("validation", { fieldErrors: { durak: ["Bu dizide bu durak dolu."] } });
    }
    const { story, itemIds } = await checked(ctx, values);
    const base = slugify(values.title.tr) || "hikaye";
    let slug = base;
    for (let n = 2; await storySlugTaken(ctx.tx, slug); n += 1) slug = `${base}-${String(n)}`;
    const id = await insertStory(ctx.tx, ctx.venueId, slug, story);
    await setStoryItems(ctx.tx, ctx.venueId, id, itemIds);
    await audit(ctx, "content.story_created", id, { title: { from: null, to: values.title.tr } });
    return ok({ id });
  },
});

export const saveStory = venueAction({
  ...write,
  schema: z
    .object({ venueId: z.uuid(), storyId: z.uuid(), surum: z.coerce.number().int() })
    .loose(),
  handler: async (input, ctx) => {
    const before = await storyDetail(ctx.tx, input.storyId);
    if (!before) return fail("notFound");
    const { values, errors } = parseStoryForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    if (
      values.collection &&
      values.chapterNo &&
      (await storyStopTaken(ctx.tx, values.collection, values.chapterNo, input.storyId))
    ) {
      return fail("validation", { fieldErrors: { durak: ["Bu dizide bu durak dolu."] } });
    }
    const { story, itemIds } = await checked(ctx, values);
    if (!(await updateStory(ctx.tx, input.storyId, input.surum, story))) return fail("conflict");
    await setStoryItems(ctx.tx, ctx.venueId, input.storyId, itemIds);
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    if (before.title.tr !== story.title.tr)
      changes.title = { from: before.title.tr, to: story.title.tr };
    if (before.status !== story.status) changes.status = { from: before.status, to: story.status };
    if (JSON.stringify(before.bodyMd) !== JSON.stringify(story.bodyMd)) {
      changes.body = { from: null, to: "değişti" };
    }
    await audit(ctx, "content.story_updated", input.storyId, changes);
    return ok({ version: input.surum + 1 });
  },
});

export const removeStory = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), storyId: z.uuid() }),
  handler: async ({ storyId }, ctx) => {
    const before = await storyDetail(ctx.tx, storyId);
    if (!before) return fail("notFound");
    await deleteStory(ctx.tx, storyId);
    await audit(ctx, "content.story_deleted", storyId, {
      title: { from: before.title.tr, to: null },
    });
    return ok(null);
  },
});

export const reorderStory = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), storyId: z.uuid(), yon: z.enum(["up", "down"]) }),
  handler: async ({ storyId, yon }, ctx) => {
    if (!(await moveStory(ctx.tx, storyId, yon))) return fail("notFound");
    await audit(ctx, "content.story_moved", storyId, { sort: { from: null, to: yon } });
    return ok(null);
  },
});
