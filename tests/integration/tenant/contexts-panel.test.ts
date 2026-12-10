import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, listContexts, withVenue } from "@/server/db/tenant";
import {
  createContext,
  createContextRange,
  defaultCode,
  removeContext,
  saveContext,
} from "@/server/panel/contexts";

import { createUser, createVenue, removeUsers, removeVenues, type TestVenue } from "./fixtures";

/**
 * QR contexts (D-31; SCR-114, REQ-028, BR-BGL-001). Real database; session, IP and cache refresh
 * stubbed.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.58"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

describe("REQ-028: contexts in the panel", () => {
  let venue: TestVenue;
  let other: TestVenue;
  const user = { manager: "", staff: "" };

  beforeAll(async () => {
    venue = await createVenue("bgl-a");
    other = await createVenue("bgl-b");
    user.manager = await createUser();
    user.staff = await createUser();
    await addMember(venue.id, user.manager, "manager");
    await addMember(venue.id, user.staff, "staff");
    await addMember(other.id, user.manager, "manager");
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
    await removeUsers(Object.values(user));
  });

  beforeEach(() => {
    signIn(user.manager);
  });

  const codes = (venueId: string) =>
    withVenue(venueId, async (tx) => (await listContexts(tx)).map((row) => row.code));

  it("makes a code from the kind and the name", () => {
    expect(defaultCode("table", "12")).toBe("M12");
    expect(defaultCode("room", "204")).toBe("O204");
    expect(defaultCode("zone", "Bahçe Üst")).toBe("B-Bahce-Ust");
    expect(defaultCode("sunbed", "Işık 3")).toBe("S-Isik-3");
  });

  it("adds one, a range in order, and refuses codes already used", async () => {
    expect(
      await createContext({ venueId: venue.id, tur: "table", ad: "1", bolge: "Bahçe" }),
    ).toMatchObject({
      ok: true,
    });
    expect(
      await createContextRange({ venueId: venue.id, aralikTur: "table", ilk: "2", son: "5" }),
    ).toEqual({ ok: true, data: { count: 4 } });
    expect(await codes(venue.id)).toEqual(["M1", "M2", "M3", "M4", "M5"]);

    const clash = await createContextRange({
      venueId: venue.id,
      aralikTur: "table",
      ilk: "5",
      son: "6",
    });
    expect(clash).toMatchObject({ ok: false, code: "validation" });
    expect(await codes(venue.id)).toHaveLength(5); // nothing of the range was added

    expect(
      await createContext({ venueId: venue.id, tur: "room", ad: "Teras", kod: "bad code!" }),
    ).toMatchObject({ ok: false, code: "validation" });
    expect(
      await createContextRange({ venueId: venue.id, aralikTur: "room", ilk: "1", son: "500" }),
    ).toMatchObject({ ok: false, code: "validation" });

    // the same code is fine in another venue
    expect(await createContext({ venueId: other.id, tur: "table", ad: "1" })).toMatchObject({
      ok: true,
    });
  });

  it("edits and deletes; another venue's context and staff are refused", async () => {
    const created = await createContext({ venueId: venue.id, tur: "sunbed", ad: "7" });
    if (!created.ok) throw new Error(created.message);
    const id = created.data.id;
    expect(
      await saveContext({ venueId: venue.id, contextId: id, tur: "sunbed", ad: "7", kod: "M1" }),
    ).toMatchObject({ ok: false, code: "validation" }); // M1 is taken
    expect(
      await saveContext({ venueId: venue.id, contextId: id, tur: "sunbed", ad: "8", kod: "S8" }),
    ).toEqual({ ok: true, data: null });
    expect(await codes(venue.id)).toContain("S8");

    const foreign = await withVenue(other.id, async (tx) => (await listContexts(tx))[0]!.id);
    expect(await removeContext({ venueId: venue.id, contextId: foreign })).toMatchObject({
      ok: false,
      code: "notFound",
    });

    signIn(user.staff);
    expect(await removeContext({ venueId: venue.id, contextId: id })).toMatchObject({
      ok: false,
      code: "forbidden",
    });
    signIn(user.manager);
    expect(await removeContext({ venueId: venue.id, contextId: id })).toEqual({
      ok: true,
      data: null,
    });
    expect(await codes(venue.id)).not.toContain("S8");
  });
});
