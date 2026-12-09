import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, itemExtras, withVenue } from "@/server/db/tenant";
import { parseExtrasForm, saveItemExtras } from "@/server/panel/item-extras";
import { createItem } from "@/server/panel/items";

import { createUser, createVenue, removeUsers, removeVenues, type TestVenue } from "./fixtures";

/**
 * A product's photo and relations from the panel (D-25; REQ-009, BR-ILS-001). Session, IP and
 * cache refresh stubbed; database, roles and row level security real.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.52"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

async function newItem(venueId: string, name: string, kind = "dish"): Promise<string> {
  const created = await createItem({ venueId, ad_tr: name, tur: kind, durum: "draft" });
  if (!created.ok) throw new Error(created.message);
  return created.data.id;
}

describe("REQ-009: a product's photo and relations", () => {
  let venue: TestVenue;
  let other: TestVenue;
  const user = { manager: "", staff: "", outsider: "" };
  const id = { dish: "", side: "", drink: "", set: "", tasting: "", foreign: "" };

  beforeAll(async () => {
    [venue, other] = [await createVenue("ext-a"), await createVenue("ext-b")];
    user.manager = await createUser();
    user.staff = await createUser();
    user.outsider = await createUser();
    await addMember(venue.id, user.manager, "manager");
    await addMember(venue.id, user.staff, "staff");
    await addMember(other.id, user.outsider, "manager");
    signIn(user.manager);
    id.dish = await newItem(venue.id, "Köfte");
    id.side = await newItem(venue.id, "Piyaz");
    id.drink = await newItem(venue.id, "Ayran", "drink");
    id.set = await newItem(venue.id, "Köfte menü", "set");
    id.tasting = await newItem(venue.id, "Tadım", "tasting");
    signIn(user.outsider);
    id.foreign = await newItem(other.id, "Başka mekânın ürünü");
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
    await removeUsers(Object.values(user));
  });

  beforeEach(() => {
    signIn(user.manager);
  });

  it("BR-ILS-001: a product is never related to itself; duplicates and limits are handled", () => {
    const parsed = parseExtrasForm(
      { yanina: [id.dish, id.side, id.side], oneri: [id.drink, "not-an-id"] },
      id.dish,
      "dish",
    );
    expect(parsed.errors).toEqual({});
    expect(parsed.values.pairings).toEqual([id.side]);
    expect(parsed.values.suggestions).toEqual([id.drink]);

    const many = Array.from(
      { length: 7 },
      (_, n) => `0190f000-0000-7000-8000-00000000000${String(n)}`,
    );
    expect(parseExtrasForm({ yanina: many }, id.dish, "dish").errors).toHaveProperty("yanina");
    expect(parseExtrasForm({ bilesen0: id.side, adet0: "0" }, id.set, "set").errors).toHaveProperty(
      "adet0",
    );
    expect(
      parseExtrasForm({ durak0Aciklama: "Adsız" }, id.tasting, "tasting").errors,
    ).toHaveProperty("durak0Baslik");
  });

  it("pairings are saved; another venue's products are ignored", async () => {
    const saved = await saveItemExtras({
      venueId: venue.id,
      itemId: id.dish,
      yanina: [id.side, id.foreign],
      oneri: [id.drink],
    });
    expect(saved).toEqual({ ok: true, data: null });
    const extras = await withVenue(venue.id, (tx) => itemExtras(tx, id.dish));
    expect(extras?.pairings).toEqual([id.side]);
    expect(extras?.suggestions).toEqual([id.drink]);

    await saveItemExtras({ venueId: venue.id, itemId: id.dish, yanina: [], oneri: [] });
    const cleared = await withVenue(venue.id, (tx) => itemExtras(tx, id.dish));
    expect(cleared?.pairings).toEqual([]);
  });

  it("a set's components and a tasting menu's courses are saved in order", async () => {
    await saveItemExtras({
      venueId: venue.id,
      itemId: id.set,
      bilesen0: id.dish,
      adet0: "2",
      bilesen1: id.drink,
      adet1: "1",
    });
    const set = await withVenue(venue.id, (tx) => itemExtras(tx, id.set));
    expect(set?.components).toEqual([
      { itemId: id.dish, qty: 2 },
      { itemId: id.drink, qty: 1 },
    ]);

    await saveItemExtras({
      venueId: venue.id,
      itemId: id.tasting,
      durak0Baslik: "Başlangıç",
      durak0Urun: id.side,
      durak2Baslik: "Ana yemek",
      durak2Urun: id.foreign,
      durak2Aciklama: "Közde",
    });
    const tasting = await withVenue(venue.id, (tx) => itemExtras(tx, id.tasting));
    expect(tasting?.courses).toEqual([
      { no: 1, title: "Başlangıç", itemId: id.side, description: "" },
      { no: 2, title: "Ana yemek", itemId: null, description: "Közde" },
    ]);
  });

  it("staff and another venue's manager are refused", async () => {
    signIn(user.staff);
    expect(
      await saveItemExtras({ venueId: venue.id, itemId: id.dish, yanina: [id.side] }),
    ).toMatchObject({ ok: false, code: "forbidden" });
    signIn(user.outsider);
    expect(
      await saveItemExtras({ venueId: other.id, itemId: id.dish, yanina: [id.foreign] }),
    ).toMatchObject({ ok: false, code: "notFound" });
  });
});
