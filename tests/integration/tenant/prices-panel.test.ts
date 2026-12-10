import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, priceBatchDetail, withVenue } from "@/server/db/tenant";
import { itemPrices, items, sectionItems } from "@/server/db/tenant/tables";
import { saveItem } from "@/server/panel/items";
import { applyBulkPrices, previewBulkPrices, revertBulkPrices } from "@/server/panel/prices";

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
 * Bulk prices and their undo (D-30; SCR-113, REQ-027, BR-FYT-003, BR-FYT-004). Real database;
 * session, IP and cache refresh stubbed.
 */
vi.mock("@/server/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/server/request", () => ({
  clientIp: () => Promise.resolve("203.0.113.57"),
  hashIp: () => "ip-hash",
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const signIn = (userId: string) => {
  vi.mocked(getSession).mockResolvedValue({
    user: { id: userId, email: `${userId}@test.example.com`, twoFactorEnabled: true },
    session: {},
  } as unknown as Session);
};

describe("REQ-027: bulk prices", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let otherBase: MenuBase;
  const user = { manager: "", staff: "" };
  const line = { first: "", second: "", other: "" };

  beforeAll(async () => {
    venue = await createVenue("fyt-a");
    other = await createVenue("fyt-b");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    otherBase = await withVenue(other.id, (tx) => createMenuBase(tx, other.id));
    for (const [v, b] of [
      [venue, base],
      [other, otherBase],
    ] as const) {
      await withVenue(v.id, (tx) =>
        tx.insert(sectionItems).values({ venueId: v.id, sectionId: b.sectionId, itemId: b.itemId }),
      );
    }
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

  /** The base item in the base section with two lines: 90,00 ₺ and 120,00 ₺. */
  beforeEach(async () => {
    signIn(user.manager);
    const rows = await withVenue(venue.id, async (tx) => {
      await tx.delete(itemPrices).where(eq(itemPrices.itemId, base.itemId));
      return tx
        .insert(itemPrices)
        .values([
          {
            venueId: venue.id,
            itemId: base.itemId,
            unit: "portion",
            amountMinor: 9_000,
            isDefault: true,
          },
          {
            venueId: venue.id,
            itemId: base.itemId,
            unit: "size",
            label: { tr: "Büyük" },
            amountMinor: 12_000,
            sort: 1,
          },
        ])
        .returning({ id: itemPrices.id });
    });
    line.first = rows[0]!.id;
    line.second = rows[1]!.id;
    const [otherRow] = await withVenue(other.id, (tx) =>
      tx
        .insert(itemPrices)
        .values({ venueId: other.id, itemId: otherBase.itemId, amountMinor: 9_000 })
        .returning({ id: itemPrices.id }),
    );
    line.other = otherRow!.id;
  });

  const amounts = () =>
    withVenue(venue.id, async (tx) => {
      const rows = await tx
        .select({ id: itemPrices.id, amount: itemPrices.amountMinor })
        .from(itemPrices)
        .where(eq(itemPrices.itemId, base.itemId));
      return Object.fromEntries(rows.map((row) => [row.id, row.amount]));
    });
  const rule = { tur: "yuzde", deger: "8", yuvarlama: "up5" };

  it("BR-FYT-003: previews old → new, then applies the same in one batch", async () => {
    const preview = await previewBulkPrices({
      venueId: venue.id,
      bolum: [base.sectionId],
      ...rule,
    });
    if (!preview.ok) throw new Error(preview.message);
    expect(preview.data.lines.map((l) => [l.amountMinor, l.newMinor])).toEqual([
      [9_000, 10_000],
      [12_000, 13_000],
    ]);
    expect(await amounts()).toEqual({ [line.first]: 9_000, [line.second]: 12_000 }); // nothing written

    const [{ version: before }] = await withVenue(venue.id, (tx) =>
      tx.select({ version: items.version }).from(items).where(eq(items.id, base.itemId)),
    ).then((rows) => rows as [{ version: number }]);
    const applied = await applyBulkPrices({ venueId: venue.id, bolum: [base.sectionId], ...rule });
    if (!applied.ok) throw new Error(applied.message);
    expect(applied.data.applied).toBe(2);
    expect(await amounts()).toEqual({ [line.first]: 10_000, [line.second]: 13_000 });
    const detail = await withVenue(venue.id, (tx) => priceBatchDetail(tx, applied.data.batchId));
    expect(detail?.batch).toMatchObject({ kind: "bulk", changeCount: 2 });
    const [{ version: after }] = await withVenue(venue.id, (tx) =>
      tx.select({ version: items.version }).from(items).where(eq(items.id, base.itemId)),
    ).then((rows) => rows as [{ version: number }]);
    expect(after).toBe(before + 1); // an open product form cannot save its stale prices
  });

  it("BR-FYT-004: undo restores untouched lines, skips and reports a changed one, once", async () => {
    const applied = await applyBulkPrices({ venueId: venue.id, bolum: [base.sectionId], ...rule });
    if (!applied.ok) throw new Error(applied.message);
    await withVenue(venue.id, (tx) =>
      tx.update(itemPrices).set({ amountMinor: 13_500 }).where(eq(itemPrices.id, line.second)),
    );

    const undone = await revertBulkPrices({ venueId: venue.id, batchId: applied.data.batchId });
    if (!undone.ok) throw new Error(undone.message);
    expect(undone.data.applied).toBe(1);
    expect(undone.data.skipped).toEqual([{ itemName: "Temel ürün", reason: "changed" }]);
    expect(await amounts()).toEqual({ [line.first]: 9_000, [line.second]: 13_500 });

    expect(
      await revertBulkPrices({ venueId: venue.id, batchId: applied.data.batchId }),
    ).toMatchObject({ ok: false, code: "conflict" });
    const revert = await withVenue(venue.id, (tx) => priceBatchDetail(tx, undone.data.revertId));
    expect(revert?.batch).toMatchObject({ kind: "revert", revertsId: applied.data.batchId });
  });

  it("a product save keeps its line ids and records only changed amounts", async () => {
    const [{ version }] = await withVenue(venue.id, (tx) =>
      tx.select({ version: items.version }).from(items).where(eq(items.id, base.itemId)),
    ).then((rows) => rows as [{ version: number }]);
    const saved = await saveItem({
      venueId: venue.id,
      itemId: base.itemId,
      surum: String(version),
      ad_tr: "Temel ürün",
      tur: "dish",
      durum: "published",
      fiyat0Tutar: "95",
      fiyat0Birim: "portion",
      fiyat1Tutar: "120",
      fiyat1Birim: "size",
      fiyat1Etiket: "Büyük",
      varsayilan: "0",
    });
    expect(saved).toMatchObject({ ok: true });
    expect(await amounts()).toEqual({ [line.first]: 9_500, [line.second]: 12_000 });
  });

  it("refuses bad input, staff, and other venues' sections and batches", async () => {
    expect(
      await previewBulkPrices({ venueId: venue.id, bolum: [], tur: "yuzde", deger: "abc" }),
    ).toMatchObject({ ok: false, code: "validation" });
    expect(
      await applyBulkPrices({
        venueId: venue.id,
        bolum: [base.sectionId],
        tur: "yuzde",
        deger: "250",
      }),
    ).toMatchObject({ ok: false, code: "validation" });

    // another venue's section reaches nothing; its batch is not found
    expect(
      await applyBulkPrices({ venueId: venue.id, bolum: [otherBase.sectionId], ...rule }),
    ).toMatchObject({ ok: false, code: "validation" });
    const foreign = await applyBulkPrices({
      venueId: other.id,
      bolum: [otherBase.sectionId],
      ...rule,
    });
    if (!foreign.ok) throw new Error(foreign.message);
    expect(
      await revertBulkPrices({ venueId: venue.id, batchId: foreign.data.batchId }),
    ).toMatchObject({ ok: false, code: "notFound" });

    signIn(user.staff);
    expect(
      await applyBulkPrices({ venueId: venue.id, bolum: [base.sectionId], ...rule }),
    ).toMatchObject({ ok: false, code: "forbidden" });
  });
});
