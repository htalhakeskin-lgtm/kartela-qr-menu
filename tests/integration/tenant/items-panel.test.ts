import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, itemDetail, listItems, withVenue } from "@/server/db/tenant";
import { createItem, parseItemForm, saveItem } from "@/server/panel/items";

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
 * Products from the panel (D-24; REQ-024, REQ-005, BR-FYT-001…002, BR-KRC-003). Session, IP and
 * cache refresh stubbed; database, roles and row level security real.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.51"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

describe("REQ-024: products in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;
  const user = { manager: "", staff: "", outsider: "" };

  beforeAll(async () => {
    [venue, other] = [await createVenue("urn-a"), await createVenue("urn-b")];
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

  it("BR-FYT-001…002: price lines are parsed and checked", () => {
    const valid = parseItemForm({
      ad_tr: "Çay",
      durum: "published",
      fiyat0Birim: "glass",
      fiyat0Tutar: "25",
      fiyat1Birim: "size",
      fiyat1Etiket: "Büyük",
      fiyat1Tutar: "37,50",
      varsayilan: "1",
      alerjen: ["milk"],
      eser: ["milk", "nuts"],
    });
    expect(valid.errors).toEqual({});
    expect(valid.values?.prices).toEqual([
      { unit: "glass", label: null, amountMinor: 2500, isDefault: false },
      { unit: "size", label: { tr: "Büyük" }, amountMinor: 3750, isDefault: true },
    ]);
    expect(valid.values?.mayContain).toEqual(["nuts"]); // an allergen is not also "may contain"

    const kgAnd100g = parseItemForm({
      ad_tr: "Peynir",
      fiyat0Birim: "per_kg",
      fiyat0Tutar: "500",
      fiyat1Birim: "per_100g",
      fiyat1Tutar: "55",
    });
    expect(kgAnd100g.errors).toHaveProperty("fiyat0Tutar");
    expect(parseItemForm({ ad_tr: "Boş", durum: "published" }).errors).toHaveProperty(
      "fiyat0Tutar",
    );
    expect(parseItemForm({ ad_tr: "Taslak", durum: "draft" }).errors).toEqual({});
    expect(parseItemForm({ ad_tr: "Kötü", fiyat0Tutar: "12.5.0" }).errors).toHaveProperty(
      "fiyat0Tutar",
    );
  });

  it("a manager adds a product in a section; staff and another venue's manager are refused", async () => {
    const created = await createItem({
      venueId: venue.id,
      ad_tr: "Mercimek çorbası",
      durum: "published",
      fiyat0Tutar: "120",
      bolum: [base.sectionId, otherBase.sectionId],
    });
    if (!created.ok) throw new Error(created.message);
    const detail = await withVenue(venue.id, (tx) => itemDetail(tx, created.data.id));
    expect(detail?.item.slug).toBe("mercimek-corbasi");
    expect(detail?.sectionIds).toEqual([base.sectionId]); // another venue's section is ignored

    signIn(user.staff);
    expect(await createItem({ venueId: venue.id, ad_tr: "Gizli" })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
    signIn(user.outsider);
    expect(
      await saveItem({ venueId: other.id, itemId: created.data.id, surum: 1, ad_tr: "Başkası" }),
    ).toMatchObject({ ok: false, code: "notFound" });
  });

  it("a save is versioned, replaces prices and sections, and reports missing information", async () => {
    const [item] = (await withVenue(venue.id, (tx) => listItems(tx))).filter(
      (row) => row.slug === "mercimek-corbasi",
    );
    const saved = await saveItem({
      venueId: venue.id,
      itemId: item!.id,
      surum: 1,
      ad_tr: "Mercimek çorbası",
      durum: "published",
      tur: "dish",
      fiyat0Tutar: "130",
      bolum: [],
    });
    expect(saved).toEqual({ ok: true, data: { gaps: ["ingredients", "energy"] } });
    const detail = await withVenue(venue.id, (tx) => itemDetail(tx, item!.id));
    expect(detail?.prices.map((price) => price.amountMinor)).toEqual([13000]);
    expect(detail?.sectionIds).toEqual([]);
    expect(
      await saveItem({ venueId: venue.id, itemId: item!.id, surum: 1, ad_tr: "Eski sürüm" }),
    ).toMatchObject({ ok: false, code: "conflict" });
  });
});
