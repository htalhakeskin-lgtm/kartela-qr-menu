import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, loadVenueMenu, optionGroupDetail, withVenue } from "@/server/db/tenant";
import {
  createOptionGroup,
  parseGroupForm,
  removeOptionGroup,
  saveOptionGroup,
} from "@/server/panel/options";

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
 * Option groups and rules from the panel (D-26; SCR-107, REQ-024, BR-SCN-001…003). Session, IP
 * and cache refresh stubbed; database, roles and row level security real.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.53"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

const group = (extra: Record<string, unknown>) => ({
  ad_tr: "Şurup",
  enAz: "0",
  enCok: "2",
  secenekSatir: "6",
  kuralSatir: "3",
  ...extra,
});

describe("REQ-024: option groups and rules in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;
  const user = { manager: "", staff: "", outsider: "" };

  beforeAll(async () => {
    [venue, other] = [await createVenue("opt-a"), await createVenue("opt-b")];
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

  it("BR-SCN-001: limits, defaults and a required group's choices are checked", () => {
    expect(parseGroupForm(group({ enAz: "3", enCok: "2" })).errors).toHaveProperty("enAz");
    expect(parseGroupForm(group({ enCok: "0" })).errors).toHaveProperty("enCok");
    expect(
      parseGroupForm(
        group({
          enCok: "1",
          secenek0Ad: "Vanilya",
          secenek0Varsayilan: "on",
          secenek1Ad: "Karamel",
          secenek1Varsayilan: "on",
        }),
      ).errors,
    ).toHaveProperty("enCok");
    expect(
      parseGroupForm(group({ enAz: "1", secenek0Ad: "Vanilya", secenek0Tukendi: "on" })).errors,
    ).toHaveProperty("enAz");
    const parsed = parseGroupForm(
      group({
        secenek0Ad: "Vanilya",
        secenek0Fark: "15",
        secenek1Ad: "Şekersiz",
        secenek1Fark: "-2,50",
      }),
    );
    expect(parsed.errors).toEqual({});
    expect(parsed.values?.options.map((o) => o.priceDeltaMinor)).toEqual([1500, -250]);
    expect(parseGroupForm(group({ secenek0Ad: "A", secenek1Ad: "a" })).errors).toHaveProperty(
      "secenek1Ad",
    );
  });

  it("a manager adds a group on a product; another venue's product is ignored", async () => {
    const created = await createOptionGroup({
      venueId: venue.id,
      ...group({
        secenek0Ad: "Vanilya",
        secenek0Fark: "15",
        secenek0Alerjen: ["milk"],
        secenek1Ad: "Karamel",
        secenek1Fark: "15",
        urun: [base.itemId, otherBase.itemId],
      }),
    });
    if (!created.ok) throw new Error(created.message);
    const detail = await withVenue(venue.id, (tx) => optionGroupDetail(tx, created.data.id));
    expect(detail?.group.key).toBe("surup");
    expect(detail?.options.map((o) => [o.key, o.priceDeltaMinor, o.allergens])).toEqual([
      ["vanilya", 1500, ["milk"]],
      ["karamel", 1500, []],
    ]);
    expect(detail?.itemIds).toEqual([base.itemId]);
  });

  it("BR-SCN-003: a save keeps option ids, writes rules, and the visitor's menu follows", async () => {
    const created = await createOptionGroup({
      venueId: venue.id,
      ...group({ ad_tr: "Krema", secenek0Ad: "Krema", secenek0Fark: "10", urun: [base.itemId] }),
    });
    if (!created.ok) throw new Error(created.message);
    const before = await withVenue(venue.id, (tx) => optionGroupDetail(tx, created.data.id));
    const cream = before!.options[0]!.id;
    const saved = await saveOptionGroup({
      venueId: venue.id,
      groupId: created.data.id,
      ...group({
        ad_tr: "Krema",
        secenek0Id: cream,
        secenek0Ad: "Çırpılmış krema",
        secenek0Fark: "10",
        secenek0Diyet: ["vegan"],
        urun: [base.itemId],
        kural0Ne: cream,
        kural0Etki: "excludes",
        kural0Hedef: `o:${base.otherOptionId}`,
        kural0Mesaj: "Yulaf sütüyle krema eklenmez.",
        kural1Ne: cream,
        kural1Hedef: `o:${otherBase.optionId}`, // another venue's option: dropped
      }),
    });
    expect(saved).toEqual({ ok: true, data: null });
    const after = await withVenue(venue.id, (tx) => optionGroupDetail(tx, created.data.id));
    expect(after?.options.map((o) => [o.id, o.name.tr, o.dietsRemoved])).toEqual([
      [cream, "Çırpılmış krema", ["vegan"]],
    ]);
    expect(after?.rules).toMatchObject([
      { whenOptionId: cream, effect: "excludes", targetOptionId: base.otherOptionId },
    ]);

    const menu = await withVenue(venue.id, (tx) =>
      loadVenueMenu(tx, venue.id, { includeDrafts: true }),
    );
    const item = menu.items.find((entry) => entry.id === base.itemId);
    expect(item?.optionGroups.map((g) => g.name.tr)).toContain("Krema");
    expect(item?.optionRules).toMatchObject([
      { whenOptionId: cream, effect: "excludes", targetOptionId: base.otherOptionId },
    ]);
  });

  it("emptying an option's name deletes it with its rules", async () => {
    const created = await createOptionGroup({
      venueId: venue.id,
      ...group({ ad_tr: "Isı", secenek0Ad: "Sıcak", secenek1Ad: "Ilık" }),
    });
    if (!created.ok) throw new Error(created.message);
    const detail = await withVenue(venue.id, (tx) => optionGroupDetail(tx, created.data.id));
    const [hot, warm] = detail!.options;
    await saveOptionGroup({
      venueId: venue.id,
      groupId: created.data.id,
      ...group({
        ad_tr: "Isı",
        secenek0Id: hot!.id,
        secenek0Ad: "Sıcak",
        secenek1Id: warm!.id,
        secenek1Ad: "Ilık",
        kural0Ne: hot!.id,
        kural0Hedef: `o:${warm!.id}`,
      }),
    });
    await saveOptionGroup({
      venueId: venue.id,
      groupId: created.data.id,
      ...group({ ad_tr: "Isı", secenek0Id: hot!.id, secenek0Ad: "Sıcak", secenek1Id: warm!.id }),
    });
    const after = await withVenue(venue.id, (tx) => optionGroupDetail(tx, created.data.id));
    expect(after?.options.map((o) => o.id)).toEqual([hot!.id]);
    expect(after?.rules).toEqual([]);
  });

  it("staff and another venue's manager are refused; a group is removed", async () => {
    signIn(user.staff);
    expect(await createOptionGroup({ venueId: venue.id, ...group({}) })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
    signIn(user.outsider);
    expect(
      await saveOptionGroup({ venueId: other.id, groupId: base.groupId, ...group({}) }),
    ).toMatchObject({ ok: false, code: "notFound" });
    expect(await removeOptionGroup({ venueId: other.id, groupId: base.groupId })).toMatchObject({
      ok: false,
      code: "notFound",
    });
    signIn(user.manager);
    expect(await removeOptionGroup({ venueId: venue.id, groupId: base.groupId })).toEqual({
      ok: true,
      data: null,
    });
    expect(await withVenue(venue.id, (tx) => optionGroupDetail(tx, base.groupId))).toBeNull();
  });
});
