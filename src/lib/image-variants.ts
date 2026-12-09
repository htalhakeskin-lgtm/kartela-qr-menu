/**
 * BR-MDY-001: what an upload really is, from its first bytes (magic bytes), never from its name or
 * the browser's content type. Pure; `sharp` decodes and re-encodes it afterwards.
 */
export type ImageKind = "jpeg" | "png" | "webp" | "avif";

const ascii = (bytes: Uint8Array, start: number, end: number) =>
  String.fromCharCode(...bytes.subarray(start, end));

export function sniffImage(bytes: Uint8Array): ImageKind | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (
    bytes[0] === 0x89 &&
    ascii(bytes, 1, 4) === "PNG" &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return "webp";
  // ISO-BMFF: size (4 bytes), "ftyp", major brand
  if (ascii(bytes, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(bytes, 8, 12))) {
    return "avif";
  }
  return null;
}

/** P-08 / REQ-025: the widths an upload is stored at, never wider than the photo itself. */
export const VARIANT_WIDTHS = [640, 960, 1280, 1920, 2560] as const;

export function variantWidths(width: number): number[] {
  const fitting = VARIANT_WIDTHS.filter((candidate) => candidate <= width);
  return fitting.length > 0 ? [...fitting] : [width];
}

/**
 * The stored variant to serve for a requested width: the narrowest one at least that wide, or
 * the widest there is. `largest` is the width in the stored URL (…/{id}/{largest}.webp).
 */
export function variantFor(requested: number, largest: number): number {
  const widths = variantWidths(largest);
  return widths.find((candidate) => candidate >= requested) ?? largest;
}
