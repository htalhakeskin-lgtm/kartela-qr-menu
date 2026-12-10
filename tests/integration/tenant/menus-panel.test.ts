import { verifyPassword } from "better-auth/crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import {
  addMember,
  deleteMenu,
  listMenus,
  menuAccessOf,
  menuSectionsOf,
  withVenue,
} from "@/server/db/tenant";
import {
  createMenu,
  createSection,
  parseMenuForm,
  removeMenu,
  removeSection,
  reorderMenu,
  reorderSection,
  saveMenu,
} from "@/server/panel/menus";

import { createUser, createVenue, removeUsers, removeVenues, type TestVenue } from "./fixtures";

/**
 * Menus and sections from the panel (D-23; REQ-024, BR-KRC-003). Session, IP and cache refresh
 * stubbed; database, roles and row level security real.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.41"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

const menusOf = (venueId: string) => withVenue(venueId, (tx) => listMenus(tx));

describe("REQ-024: menus and sections in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  const user = { manager: "", staff: "", outsider: "" };

  beforeAll(async () => {
    [venue, other] = [await createVenue("mnu-a"), await createVenue("mnu-b")];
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

  it("the form reads days, windows and what shows outside them", () => {
    const { values, errors } = parseMenuForm({
      ad_tr: "Kahvaltı",
      ad_en: "Breakfast",
      tur: "breakfast",
      gun6: "on",
      gun7: "on",
      pencere1Baslangic: "08:00",
      pencere1Bitis: "12:00",
      disarida: "hide",
    });
    expect(errors).toEqual({});
    expect(values).toEqual({
      name: { tr: "Kahvaltı", en: "Breakfast" },
      kind: "breakfast",
      schedule: { days: [6, 7], windows: [{ start: "08:00", end: "12:00" }] },
      outsideWindow: "hide",
      access: "public",
      contexts: [],
      passwordHash: null,
    });
    expect(parseMenuForm({ ad_tr: "Gece", pencere1Baslangic: "8" }).errors).toHaveProperty(
      "pencere1Baslangic",
    );
    expect(parseMenuForm({ ad_en: "Only English" }).errors).toHaveProperty("ad_tr");
  });

  it("BR-GZL-001: a password menu needs a password unless one is stored; QR codes are the venue's", () => {
    const context = { contextCodes: ["M1", "B2"], hasPassword: false };
    expect(parseMenuForm({ ad_tr: "Defter", erisim: "password" }, context).errors).toHaveProperty(
      "sifre",
    );
    expect(
      parseMenuForm({ ad_tr: "Defter", erisim: "password", sifre: "abc" }, context).errors,
    ).toHaveProperty("sifre");
    const kept = parseMenuForm(
      { ad_tr: "Defter", erisim: "password" },
      { ...context, hasPassword: true },
    );
    expect(kept.errors).toEqual({});
    expect(kept.password).toBeNull();
    expect(kept.values).not.toHaveProperty("passwordHash");
    const limited = parseMenuForm(
      { ad_tr: "Bahçe", erisim: "public", sifre: "yok", baglam_B2: "on", baglam_X9: "on" },
      context,
    );
    expect(limited.values).toMatchObject({
      access: "public",
      contexts: ["B2"],
      passwordHash: null,
    });
    expect(limited.password).toBeNull();
  });

  it("BR-GZL-001: the password is stored as a hash, replaced, and cleared when the menu opens", async () => {
    const created = await createMenu({
      venueId: venue.id,
      ad_tr: "Defter",
      erisim: "password",
      sifre: "kavurma",
    });
    if (!created.ok) throw new Error("menu not created");
    const stored = async () =>
      withVenue(venue.id, (tx) => menuAccessOf(tx, "defter")).then((row) => row!);
    const first = await stored();
    expect(first.access).toBe("password");
    expect(first.passwordHash).not.toContain("kavurma");
    expect(await verifyPassword({ hash: first.passwordHash!, password: "kavurma" })).toBe(true);

    const menu = (await menusOf(venue.id)).find((entry) => entry.id === created.data.id)!;
    expect(menu).toMatchObject({ access: "password", hasPassword: true });
    expect(menu).not.toHaveProperty("passwordHash");
    // An empty field keeps the password.
    await saveMenu({
      venueId: venue.id,
      menuId: menu.id,
      surum: menu.version,
      ad_tr: "Defter",
      erisim: "password",
    });
    expect((await stored()).passwordHash).toBe(first.passwordHash);

    await saveMenu({
      venueId: venue.id,
      menuId: menu.id,
      surum: menu.version + 1,
      ad_tr: "Defter",
      erisim: "public",
    });
    expect(await stored()).toMatchObject({ access: "public", passwordHash: null });
    // The venue's only menu cannot be removed from the panel; the test clears its own row.
    await withVenue(venue.id, (tx) => deleteMenu(tx, menu.id));
  });

  it("a manager creates menus with distinct slugs; staff and another venue are refused", async () => {
    const first = await createMenu({ venueId: venue.id, ad_tr: "Kahvaltı" });
    const second = await createMenu({ venueId: venue.id, ad_tr: "Kahvaltı" });
    expect(first.ok && second.ok).toBe(true);
    expect((await menusOf(venue.id)).map((menu) => menu.slug)).toEqual(["kahvalti", "kahvalti-2"]);

    signIn(user.staff);
    expect(await createMenu({ venueId: venue.id, ad_tr: "Gizli" })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
    signIn(user.outsider);
    expect(await createMenu({ venueId: venue.id, ad_tr: "Başkası" })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
  });

  it("a stale version is a conflict; order moves by one; the last menu stays", async () => {
    const [menu, second] = await menusOf(venue.id);
    expect(
      await saveMenu({ venueId: venue.id, menuId: menu!.id, surum: menu!.version, ad_tr: "Sabah" }),
    ).toMatchObject({ ok: true });
    expect(
      await saveMenu({ venueId: venue.id, menuId: menu!.id, surum: menu!.version, ad_tr: "Öğle" }),
    ).toMatchObject({ ok: false, code: "conflict" });

    await reorderMenu({ venueId: venue.id, menuId: second!.id, yon: "up" });
    expect((await menusOf(venue.id)).map((entry) => entry.id)).toEqual([second!.id, menu!.id]);

    await removeMenu({ venueId: venue.id, menuId: second!.id });
    expect(await removeMenu({ venueId: venue.id, menuId: menu!.id })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
  });

  it("sections nest one level, move among siblings and are removed", async () => {
    const [menu] = await menusOf(venue.id);
    const a = await createSection({ venueId: venue.id, menuId: menu!.id, ad_tr: "Çorbalar" });
    const b = await createSection({ venueId: venue.id, menuId: menu!.id, ad_tr: "Tatlılar" });
    if (!a.ok || !b.ok) throw new Error("sections not created");
    const child = await createSection({
      venueId: venue.id,
      menuId: menu!.id,
      ustBolum: a.data.id,
      ad_tr: "Sıcak çorbalar",
    });
    if (!child.ok) throw new Error("child not created");
    expect(
      await createSection({
        venueId: venue.id,
        menuId: menu!.id,
        ustBolum: child.data.id,
        ad_tr: "Üçüncü düzey",
      }),
    ).toMatchObject({ ok: false, code: "validation" });

    await reorderSection({ venueId: venue.id, sectionId: b.data.id, yon: "up" });
    const order = (await withVenue(venue.id, (tx) => menuSectionsOf(tx, menu!.id)))
      .filter((section) => !section.parentId)
      .map((section) => section.name.tr);
    expect(order).toEqual(["Tatlılar", "Çorbalar"]);

    await removeSection({ venueId: venue.id, sectionId: a.data.id });
    const left = await withVenue(venue.id, (tx) => menuSectionsOf(tx, menu!.id));
    expect(left.map((section) => section.name.tr)).toEqual(["Tatlılar"]); // the child went with it
  });
});
