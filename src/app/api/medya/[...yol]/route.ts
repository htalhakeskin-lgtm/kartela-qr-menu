import { readLocalMedia } from "@/server/media/storage";

/**
 * The local media store's files (D-28): only where there is no Blob store (development, CI). The
 * path is {venue id}/{asset id}/{width}.webp, nothing else; anything else is a 404. Uploads are
 * public photos of a menu, like the Blob store's: no session is needed.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ yol: string[] }> },
): Promise<Response> {
  const { yol } = await params;
  const [venueId = "", assetId = "", file = "", ...rest] = yol;
  if (
    rest.length > 0 ||
    !UUID.test(venueId) ||
    !UUID.test(assetId) ||
    !/^\d{2,4}\.webp$/.test(file)
  ) {
    return new Response(null, { status: 404 });
  }
  const body = await readLocalMedia([venueId, assetId, file]);
  if (!body) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
