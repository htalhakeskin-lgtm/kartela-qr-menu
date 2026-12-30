import type { ImageView } from "../menu/view";

/**
 * A stock photo cut at the CDN to the tallest ratio it is shown in (D-40, Keşfet LCP). A portrait
 * original shown 4:3 otherwise travels whole: at the same width it weighs half again as much,
 * and on a phone those bytes compete with the opening picture. Only a source taller than `ratio`
 * is cut (a wider one is already the lighter shape), at its focal point; width and height follow
 * the cut so next/image keeps the right intrinsic size. The loader keeps ar / fp-* (K-16).
 * Other sources (panel uploads) are returned as they are.
 *
 * `both` also cuts a wider source: a landscape photo in a portrait or square frame otherwise
 * arrives at the frame's width but not its height, and is stretched (GK-04).
 */
export function croppedImage(
  image: Pick<ImageView, "src" | "width" | "height" | "focalX" | "focalY">,
  ratio: readonly [number, number],
  both = false,
): { src: string; width: number; height: number } {
  const [w, h] = ratio;
  const original = { src: image.src, width: image.width, height: image.height };
  if (!image.src.startsWith("https://images.unsplash.com/")) return original;
  const wider = image.width * h > image.height * w;
  if (wider ? !both : image.width * h === image.height * w) return original;
  const url = new URL(image.src);
  url.searchParams.set("fit", "crop");
  url.searchParams.set("crop", "focalpoint");
  url.searchParams.set("ar", `${String(w)}:${String(h)}`);
  url.searchParams.set("fp-x", String(image.focalX / 100));
  url.searchParams.set("fp-y", String(image.focalY / 100));
  return wider
    ? { src: url.toString(), width: Math.round((image.height * w) / h), height: image.height }
    : { src: url.toString(), width: image.width, height: Math.round((image.width * h) / w) };
}
