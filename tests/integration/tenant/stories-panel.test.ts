import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, listStories, storyDetail, withVenue } from "@/server/db/tenant";
import {
  createStory,
  parseStoryForm,
  removeStory,
  reorderStory,
  saveStory,
} from "@/server/panel/stories";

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
 * Keşfet stories from the panel (D-27; SCR-110, REQ-025). Session, IP and cache refresh stubbed;
 * database, roles and row level security real.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.54"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

describe("REQ-025: stories in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;
  const user = { manager: "", staff: "", outsider: "" };

  beforeAll(async () => {
    [venue, other] = [await createVenue("hik-a"), await createVenue("hik-b")];
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    otherBase = await withVenue(other.id, (tx) => createMenuBase(tx, other.id));
    user.manager = await createUser();
    user.staff = await createUser();
    user.outsider = await createUser();
    await addMember(venue.id, user.manager, "manager");
    await addMember(venue.id, user.staff, "staff");
    await addMember(other.id, user.outsider, "manager");
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
    await removeUsers(Object.values(user));
  });

  beforeEach(() => {
    signIn(user.manager);
  });

  it("the form is checked: Turkish title and body, a stop belongs to a series", () => {
    expect(parseStoryForm({ metin_tr: "Gövde" }).errors).toHaveProperty("baslik_tr");
    expect(parseStoryForm({ baslik_tr: "Başlık" }).errors).toHaveProperty("metin_tr");
    expect(parseStoryForm({ baslik_tr: "B", metin_tr: "M", durak: "2" }).errors).toHaveProperty(
      "durak",
    );
    expect(
      parseStoryForm({ baslik_tr: "B", metin_tr: "M", dizi: "V60 rehberi", durak: "0" }).errors,
    ).toHaveProperty("durak");
    const parsed = parseStoryForm({
      baslik_tr: "Demleme",
      metin_tr: "## Adım\nSuyu dök.",
      baslik_en: "Brewing",
      metin_en: "Pour.",
      tur: "guide",
      durum: "published",
      dizi: "V60 rehberi",
      durak: "1",
    });
    expect(parsed.errors).toEqual({});
    expect(parsed.values).toMatchObject({
      kind: "guide",
      collection: "v60-rehberi",
      chapterNo: 1,
      title: { tr: "Demleme", en: "Brewing" },
    });
  });

  it("a manager writes a story with products; another venue's product and photo are ignored", async () => {
    const created = await createStory({
      venueId: venue.id,
      baslik_tr: "Çekirdeğin yolu",
      metin_tr: "Tarladan fincana.",
      durum: "published",
      tur: "supplier",
      kapak: otherBase.storyId, // not a photo of this venue
      urun: [base.itemId, otherBase.itemId],
    });
    if (!created.ok) throw new Error(created.message);
    const story = await withVenue(venue.id, (tx) => storyDetail(tx, created.data.id));
    expect(story).toMatchObject({ slug: "cekirdegin-yolu", kind: "supplier", coverId: null });
    expect(story?.itemIds).toEqual([base.itemId]);
  });

  it("a save is versioned; a series stop is held by one story only", async () => {
    const first = await createStory({
      venueId: venue.id,
      baslik_tr: "Birinci durak",
      metin_tr: "Bir.",
      dizi: "rehber",
      durak: "1",
    });
    if (!first.ok) throw new Error(first.message);
    const second = await createStory({
      venueId: venue.id,
      baslik_tr: "İkinci durak",
      metin_tr: "İki.",
      dizi: "rehber",
      durak: "1",
    });
    expect(second).toMatchObject({ ok: false, code: "validation" });

    const saved = await saveStory({
      venueId: venue.id,
      storyId: first.data.id,
      surum: "1",
      baslik_tr: "Birinci durak: tartı",
      metin_tr: "Bir, yeniden.",
      dizi: "rehber",
      durak: "1",
    });
    expect(saved).toEqual({ ok: true, data: { version: 2 } });
    expect(
      await saveStory({
        venueId: venue.id,
        storyId: first.data.id,
        surum: "1",
        baslik_tr: "Eski sürüm",
        metin_tr: "x",
      }),
    ).toMatchObject({ ok: false, code: "conflict" });
  });

  it("the Keşfet order moves; staff and another venue's manager are refused", async () => {
    const before = await withVenue(venue.id, (tx) => listStories(tx));
    const last = before.at(-1);
    expect(await reorderStory({ venueId: venue.id, storyId: last!.id, yon: "up" })).toEqual({
      ok: true,
      data: null,
    });
    const after = await withVenue(venue.id, (tx) => listStories(tx));
    expect(after.at(-2)?.id).toBe(last!.id);

    signIn(user.staff);
    expect(
      await createStory({ venueId: venue.id, baslik_tr: "Gizli", metin_tr: "x" }),
    ).toMatchObject({ ok: false, code: "forbidden" });
    signIn(user.outsider);
    expect(await removeStory({ venueId: other.id, storyId: base.storyId })).toMatchObject({
      ok: false,
      code: "notFound",
    });
    signIn(user.manager);
    expect(await removeStory({ venueId: venue.id, storyId: base.storyId })).toEqual({
      ok: true,
      data: null,
    });
  });
});
