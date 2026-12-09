import { existsSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, mediaDetail, withVenue } from "@/server/db/tenant";
import { processUpload } from "@/server/media/process";
import { saveItemExtras } from "@/server/panel/item-extras";
import { removeMedia, saveMedia, uploadMedia } from "@/server/panel/media";

import {
  createMenuBase,
  createUser,
  createVenue,
  type MenuBase,
  removeUsers,
  removeVenues,
  type TestVenue,
} from "./fixtures";

/**
 * Panel photos (D-28; SCR-111, REQ-025, BR-MDY-001). Real sharp, real database, the local media
 * store (no Blob token in tests); session, IP and cache refresh stubbed.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.55"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

/** A test photo: a plain colour, optionally with an EXIF orientation and a camera note. */
async function photo(width: number, height: number, orientation?: number): Promise<Buffer> {
  const image = sharp({ create: { width, height, channels: 3, background: "#7a4b2a" } }).jpeg();
  return orientation
    ? image.withMetadata({ orientation, exif: { IFD0: { Make: "Test kamera" } } }).toBuffer()
    : image.toBuffer();
}

const localFile = (url: string) =>
  path.join(process.cwd(), ".data", "media", ...url.replace("/api/medya/", "").split("/"));

describe("BR-MDY-001: an upload is checked by its bytes and re-encoded", () => {
  it("refuses what is not a photo, too big or too small", async () => {
    expect(await processUpload(new TextEncoder().encode("GIF89a......"))).toEqual({
      ok: false,
      error: "not_an_image",
    });
    expect(await processUpload(new Uint8Array(11 * 1024 * 1024))).toEqual({
      ok: false,
      error: "too_large",
    });
    expect(await processUpload(await photo(200, 200))).toEqual({ ok: false, error: "too_small" });
  });

  it("applies the orientation, drops the metadata and keeps the widths under the photo's", async () => {
    const result = await processUpload(await photo(3000, 2000, 6));
    if (!result.ok) throw new Error(result.error);
    expect(result.image.variants.map((v) => v.width)).toEqual([640, 960, 1280]);
    expect(result.image.height).toBeGreaterThan(result.image.width); // turned upright
    const meta = await sharp(result.image.variants[0]!.body).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
  });
});

describe("REQ-025: photos in the panel", () => {
  let venue: TestVenue;
  let base: MenuBase;
  const user = { manager: "", staff: "" };

  beforeAll(async () => {
    venue = await createVenue("med-a");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    user.manager = await createUser();
    user.staff = await createUser();
    await addMember(venue.id, user.manager, "manager");
    await addMember(venue.id, user.staff, "staff");
  });

  afterAll(async () => {
    await removeVenues([venue.id]);
    await removeUsers(Object.values(user));
  });

  beforeEach(() => {
    signIn(user.manager);
  });

  it("a manager uploads, edits and deletes a photo; staff are refused", async () => {
    const file = new File([new Uint8Array(await photo(2000, 1500))], "kahve.jpg", {
      type: "image/jpeg",
    });
    const uploaded = await uploadMedia({ venueId: venue.id, alt_tr: "Fincanda kahve" }, file);
    if (!uploaded.ok) throw new Error(uploaded.message);
    const row = await withVenue(venue.id, (tx) => mediaDetail(tx, uploaded.data.id));
    expect(row).toMatchObject({ source: "upload", width: 1920, height: 1440 });
    expect(row?.url).toMatch(/\/1920\.webp$/);
    expect(existsSync(localFile(row!.url))).toBe(true);

    expect(
      await saveMedia({
        venueId: venue.id,
        mediaId: uploaded.data.id,
        alt_tr: "Beyaz fincanda kahve",
        alt_en: "Coffee in a white cup",
        odakX: "30",
        odakY: "70",
      }),
    ).toEqual({ ok: true, data: null });
    const saved = await withVenue(venue.id, (tx) => mediaDetail(tx, uploaded.data.id));
    expect(saved).toMatchObject({ focalX: 30, focalY: 70, alt: { en: "Coffee in a white cup" } });

    // in use on a product: cannot be deleted
    await saveItemExtras({ venueId: venue.id, itemId: base.itemId, gorsel: uploaded.data.id });
    expect(await removeMedia({ venueId: venue.id, mediaId: uploaded.data.id })).toMatchObject({
      ok: false,
      code: "conflict",
    });
    await saveItemExtras({ venueId: venue.id, itemId: base.itemId, gorsel: "" });
    expect(await removeMedia({ venueId: venue.id, mediaId: uploaded.data.id })).toEqual({
      ok: true,
      data: null,
    });
    expect(existsSync(localFile(row!.url))).toBe(false);

    signIn(user.staff);
    expect(await uploadMedia({ venueId: venue.id, alt_tr: "Gizli" }, file)).toMatchObject({
      ok: false,
      code: "forbidden",
    });
  });

  it("a file that is not a photo is refused with the field named", async () => {
    const fake = new File(["<svg xmlns='http://www.w3.org/2000/svg'/>"], "logo.jpg", {
      type: "image/jpeg",
    });
    const result = await uploadMedia({ venueId: venue.id, alt_tr: "Logo" }, fake);
    expect(result).toMatchObject({ ok: false, code: "validation" });
    expect(result.ok ? null : result.fieldErrors).toHaveProperty("dosya");
  });
});
