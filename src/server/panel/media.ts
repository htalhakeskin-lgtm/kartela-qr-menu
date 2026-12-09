import "server-only";

import { z } from "zod";

import { rateLimits } from "@/config/limits";
import { fail, type FieldErrors, ok, type Result } from "@/lib/result";
import type { Translated } from "@/platform/i18n/fallback";
import { venueAction, type VenueContext } from "@/server/action";
import { newId } from "@/server/db/columns";
import {
  deleteMedia,
  insertUpload,
  listMedia,
  mediaDetail,
  mediaUsage,
  recordAudit,
  updateMedia,
  withVenue,
} from "@/server/db/tenant";
import { type ProcessError, processUpload } from "@/server/media/process";
import { mediaStore } from "@/server/media/storage";
import { hashIp } from "@/server/request";

import { translatedField } from "./form-text";

/**
 * SCR-111 (D-28; REQ-025, BR-MDY-001): the venue's photos. An upload is authorised (permission,
 * P-08 rate limit) in one short transaction, processed and stored with no transaction open, then
 * registered with its audit entry in a second one; if that fails, its files are removed again.
 */
export async function mediaView(venueId: string) {
  const media = await withVenue(venueId, (tx) => listMedia(tx));
  return { media, uploads: mediaStore() !== null };
}

export async function mediaEditView(venueId: string, id: string) {
  return withVenue(venueId, async (tx) => {
    const media = await mediaDetail(tx, id);
    return media ? { media, usage: await mediaUsage(tx, id) } : null;
  });
}

const PROCESS_MESSAGES: Record<ProcessError, string> = {
  too_large: "Dosya 10 MB'tan büyük.",
  not_an_image: "Yalnızca JPEG, PNG, WebP ya da AVIF fotoğraf yüklenebilir.",
  unreadable: "Fotoğraf açılamadı; dosya bozuk olabilir.",
  too_small: "Fotoğraf çok küçük: kısa kenarı en az 320 piksel olmalı.",
};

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
    entity: "media",
    entityId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

const authorizeUpload = venueAction({
  permission: "content.edit",
  rateLimit: rateLimits.upload,
  schema: z.object({ venueId: z.uuid() }),
  handler: () => Promise.resolve(ok(null)),
});

const registerUpload = venueAction({
  permission: "content.edit",
  refresh: ["menu", "stories"],
  schema: z.object({
    venueId: z.uuid(),
    id: z.uuid(),
    url: z.string().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: z.record(z.string(), z.string()),
    variants: z.record(z.string(), z.unknown()),
  }),
  handler: async (input, ctx) => {
    await insertUpload(ctx.tx, ctx.venueId, { ...input, alt: input.alt as Translated });
    await audit(ctx, "content.media_uploaded", input.id, {
      size: { from: null, to: `${String(input.width)} × ${String(input.height)}` },
    });
    return ok(null);
  },
});

/** The upload form: a file and its Turkish alt text (other languages come in the photo's page). */
export async function uploadMedia(
  fields: Record<string, unknown>,
  file: unknown,
): Promise<Result<{ id: string }>> {
  const venueId = typeof fields.venueId === "string" ? fields.venueId : "";
  const errors: FieldErrors = {};
  const alt = translatedField(fields, "alt", errors, { required: true, max: 160 });
  if (!(file instanceof File) || file.size === 0) errors.dosya = ["Bir fotoğraf seçin."];
  if (!alt || !(file instanceof File) || Object.keys(errors).length > 0) {
    return fail("validation", { fieldErrors: errors });
  }

  const allowed = await authorizeUpload({ venueId });
  if (!allowed.ok) return allowed;
  const store = mediaStore();
  if (!store) {
    return fail("validation", {
      message: "Medya deposu bağlı değil; yükleme şimdilik kapalı.",
    });
  }

  const processed = await processUpload(new Uint8Array(await file.arrayBuffer()));
  if (!processed.ok) {
    return fail("validation", { fieldErrors: { dosya: [PROCESS_MESSAGES[processed.error]] } });
  }
  const id = newId();
  const urls: string[] = [];
  try {
    for (const variant of processed.image.variants) {
      urls.push(await store.put(`${venueId}/${id}/${String(variant.width)}.webp`, variant.body));
    }
  } catch {
    await store.remove(urls).catch(() => undefined);
    return fail("unexpected", { message: "Fotoğraf kaydedilemedi; biraz sonra yeniden deneyin." });
  }
  const variants = Object.fromEntries(
    processed.image.variants.map((variant, index) => [
      String(variant.width),
      { url: urls[index], height: variant.height },
    ]),
  );
  const registered = await registerUpload({
    venueId,
    id,
    url: urls.at(-1) ?? "",
    width: processed.image.width,
    height: processed.image.height,
    alt,
    variants,
  });
  if (!registered.ok) {
    await store.remove(urls).catch(() => undefined);
    return registered;
  }
  return ok({ id });
}

export function parseMediaForm(fields: Record<string, unknown>): {
  values: { alt: Translated; focalX: number; focalY: number } | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const alt = translatedField(fields, "alt", errors, { required: true, max: 160 });
  const percent = (name: string) => {
    const raw = typeof fields[name] === "string" ? fields[name].trim() : "";
    const value = /^\d{1,3}$/.test(raw) ? Number.parseInt(raw, 10) : Number.NaN;
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      errors[name] = ["0 ile 100 arasında bir yüzde girin."];
      return 50;
    }
    return value;
  };
  const focalX = percent("odakX");
  const focalY = percent("odakY");
  if (!alt || Object.keys(errors).length > 0) return { values: null, errors };
  return { values: { alt, focalX, focalY }, errors };
}

export const saveMedia = venueAction({
  permission: "content.edit",
  refresh: ["menu", "stories"],
  schema: z.object({ venueId: z.uuid(), mediaId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const before = await mediaDetail(ctx.tx, input.mediaId);
    if (!before) return fail("notFound");
    const { values, errors } = parseMediaForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    await updateMedia(ctx.tx, input.mediaId, values);
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    if (JSON.stringify(before.alt) !== JSON.stringify(values.alt)) {
      changes.alt = { from: before.alt.tr, to: values.alt.tr };
    }
    if (before.focalX !== values.focalX || before.focalY !== values.focalY) {
      changes.focal = {
        from: `${String(before.focalX)} / ${String(before.focalY)}`,
        to: `${String(values.focalX)} / ${String(values.focalY)}`,
      };
    }
    await audit(ctx, "content.media_updated", input.mediaId, changes);
    return ok(null);
  },
});

const removeMediaRow = venueAction({
  permission: "content.edit",
  refresh: ["menu", "stories"],
  schema: z.object({ venueId: z.uuid(), mediaId: z.uuid() }),
  handler: async ({ mediaId }, ctx) => {
    const before = await mediaDetail(ctx.tx, mediaId);
    if (!before) return fail("notFound");
    const usage = await mediaUsage(ctx.tx, mediaId);
    if (usage > 0) {
      return fail("conflict", {
        message: `Bu fotoğraf ${String(usage)} yerde kullanılıyor; önce ürün ya da hikâyeden kaldırın.`,
      });
    }
    await deleteMedia(ctx.tx, mediaId);
    await audit(ctx, "content.media_deleted", mediaId, { alt: { from: before.alt.tr, to: null } });
    const files =
      before.source === "upload"
        ? Object.values(before.variants ?? {}).flatMap((entry) =>
            entry && typeof entry === "object" && "url" in entry && typeof entry.url === "string"
              ? [entry.url]
              : [],
          )
        : [];
    return ok({ files });
  },
});

/** Deletes an unused photo; an upload's files go after the row is gone. */
export async function removeMedia(raw: {
  venueId: string;
  mediaId: string;
}): Promise<Result<null>> {
  const removed = await removeMediaRow(raw);
  if (!removed.ok) return removed;
  await mediaStore()
    ?.remove(removed.data.files)
    .catch(() => undefined);
  return ok(null);
}
