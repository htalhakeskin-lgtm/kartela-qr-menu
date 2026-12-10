import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, withVenue } from "@/server/db/tenant";
import { items, menus } from "@/server/db/tenant/tables";
import { saveTranslations, translationsView } from "@/server/panel/translations";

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
 * The translation screen (D-29; SCR-112, QR-26, REQ-026). Real database; the venue's languages
 * come from the registry, stubbed here as TR + EN + AR; session, IP and cache refresh stubbed.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.56"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("@/platform/tenant/registry", async (actual) => ({
  ...(await actual<object>()),
  getVenue: (slug: string) => ({ slug, defaultLocale: "tr", locales: ["tr", "en", "ar"] }),
}));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

describe("REQ-026: translations in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;
  const user = { manager: "", staff: "" };

  beforeAll(async () => {
    venue = await createVenue("cev-a");
    other = await createVenue("cev-b");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    otherBase = await withVenue(other.id, (tx) => createMenuBase(tx, other.id));
    await withVenue(venue.id, (tx) =>
      tx
        .update(items)
        .set({ description: { tr: "Taze demlenmiş", en: "Freshly brewed" } })
        .where(eq(items.id, base.itemId)),
    );
    user.manager = await createUser();
    user.staff = await createUser();
    await addMember(venue.id, user.manager, "manager");
    await addMember(venue.id, user.staff, "staff");
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
    await removeUsers(Object.values(user));
  });

  beforeEach(() => {
    signIn(user.manager);
  });

  const item = () =>
    withVenue(venue.id, async (tx) => {
      const [row] = await tx
        .select({ name: items.name, description: items.description, version: items.version })
        .from(items)
        .where(eq(items.id, base.itemId));
      return row!;
    });

  it("counts the fields per language and lists the missing ones", async () => {
    const view = await translationsView(venue.id, venue.slug, {
      locale: "en",
      show: "missing",
      kind: "item",
      page: 1,
    });
    const en = view.progress.find((entry) => entry.locale === "en");
    const ar = view.progress.find((entry) => entry.locale === "ar");
    expect(en?.done).toBe(1); // the description
    expect(ar?.done).toBe(0);
    expect(en?.total).toBe(ar?.total);
    const fields = view.entries.filter((entry) => entry.id === base.itemId).map((e) => e.field);
    expect(fields).toEqual(["name"]); // the description has English already; no ingredients text
  });

  it("writes one language, keeps Turkish, bumps the version and removes an emptied field", async () => {
    const before = await item();
    const name = `t:item:${base.itemId}:name`;
    const description = `t:item:${base.itemId}:description`;
    const saved = await saveTranslations({
      venueId: venue.id,
      dil: "ar",
      [name]: "  منتج أساسي ",
      [`t:menu:${base.menuId}:name`]: "القائمة",
    });
    expect(saved).toEqual({ ok: true, data: { changed: 2 } });
    const after = await item();
    expect(after.name).toEqual({ tr: "Temel ürün", ar: "منتج أساسي" });
    expect(after.version).toBe(before.version + 1);

    // the same text again changes nothing; an empty input removes the translation
    expect(await saveTranslations({ venueId: venue.id, dil: "ar", [name]: "منتج أساسي" })).toEqual({
      ok: true,
      data: { changed: 0 },
    });
    expect(await saveTranslations({ venueId: venue.id, dil: "en", [description]: "" })).toEqual({
      ok: true,
      data: { changed: 1 },
    });
    expect((await item()).description).toEqual({ tr: "Taze demlenmiş" });
  });

  it("refuses long text, languages the venue has not, staff and other venues' rows", async () => {
    const name = `t:item:${base.itemId}:name`;
    const long = await saveTranslations({ venueId: venue.id, dil: "en", [name]: "x".repeat(81) });
    expect(long).toMatchObject({ ok: false, code: "validation" });
    expect(long.ok ? null : long.fieldErrors?.[name]).toHaveLength(1);
    expect(
      await saveTranslations({ venueId: venue.id, dil: "de", [name]: "Grundprodukt" }),
    ).toMatchObject({ ok: false, code: "validation" });
    expect(await saveTranslations({ venueId: venue.id, dil: "tr", [name]: "Başka" })).toMatchObject(
      {
        ok: false,
        code: "validation",
      },
    );

    // names outside the register are ignored; another venue's row is out of reach (RLS)
    expect(
      await saveTranslations({
        venueId: venue.id,
        dil: "en",
        [`t:item:${base.itemId}:slug`]: "hacked",
        [`t:venue:${venue.id}:name`]: "hacked",
        [`t:item:${otherBase.itemId}:name`]: "Hacked",
      }),
    ).toEqual({ ok: true, data: { changed: 0 } });
    const foreign = await withVenue(other.id, async (tx) => {
      const [row] = await tx
        .select({ name: items.name })
        .from(items)
        .where(eq(items.id, otherBase.itemId));
      return row!.name;
    });
    expect(foreign).toEqual({ tr: "Temel ürün" });
    const menu = await withVenue(other.id, async (tx) => {
      const [row] = await tx
        .select({ name: menus.name })
        .from(menus)
        .where(eq(menus.id, otherBase.menuId));
      return row!.name;
    });
    expect(menu.en).toBeUndefined();

    signIn(user.staff);
    expect(
      await saveTranslations({ venueId: venue.id, dil: "en", [name]: "Base item" }),
    ).toMatchObject({
      ok: false,
      code: "forbidden",
    });
  });
});
