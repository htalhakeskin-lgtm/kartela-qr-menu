import "server-only";

import sharp from "sharp";

import { MAX_IMAGE_EDGE_PX, MAX_UPLOAD_BYTES } from "@/config/limits";
import { type ImageKind, sniffImage, variantWidths } from "@/lib/image-variants";

/**
 * BR-MDY-001: an upload is at most 10 MB, a JPEG / PNG / WebP / AVIF by its bytes, and is decoded
 * and re-encoded by sharp — orientation applied, every metadata block (EXIF, GPS, ICC comments)
 * dropped — into WebP variants no wider than the photo (REQ-025: 640 … 2560).
 */
export type ProcessedImage = {
  kind: ImageKind;
  /** The widest variant's size: what the register records and next/image is told. */
  width: number;
  height: number;
  variants: { width: number; height: number; body: Buffer }[];
};

export type ProcessError = "too_large" | "not_an_image" | "unreadable" | "too_small";

const MIN_EDGE_PX = 320;

export async function processUpload(
  bytes: Uint8Array,
): Promise<{ ok: true; image: ProcessedImage } | { ok: false; error: ProcessError }> {
  if (bytes.byteLength > MAX_UPLOAD_BYTES) return { ok: false, error: "too_large" };
  const kind = sniffImage(bytes);
  if (!kind) return { ok: false, error: "not_an_image" };
  try {
    // rotate() applies the EXIF orientation; the output carries no metadata unless asked.
    const source = sharp(bytes, { limitInputPixels: 60_000_000, failOn: "error" }).rotate();
    const meta = await sharp(bytes).metadata();
    const turned = (meta.orientation ?? 1) >= 5;
    const fullWidth = turned ? meta.height : meta.width;
    const fullHeight = turned ? meta.width : meta.height;
    if (Math.min(fullWidth, fullHeight) < MIN_EDGE_PX) return { ok: false, error: "too_small" };
    const scale = Math.min(1, MAX_IMAGE_EDGE_PX / Math.max(fullWidth, fullHeight));
    const variants = [];
    for (const width of variantWidths(Math.round(fullWidth * scale))) {
      const out = await source
        .clone()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toBuffer({ resolveWithObject: true });
      variants.push({ width: out.info.width, height: out.info.height, body: out.data });
    }
    const widest = variants.at(-1);
    if (!widest) return { ok: false, error: "unreadable" };
    return { ok: true, image: { kind, width: widest.width, height: widest.height, variants } };
  } catch {
    return { ok: false, error: "unreadable" };
  }
}
