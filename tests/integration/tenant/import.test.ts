import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { getSession, type Session } from "@/server/auth";
import { addMember, withVenue } from "@/server/db/tenant";
import { itemPrices, items, priceBatches, sectionItems } from "@/server/db/tenant/tables";
import { importTemplateCsv, readImportFile, tableRows } from "@/server/panel/import-rows";
import { applyImport, cancelImport, importJobView, uploadImport } from "@/server/panel/imports";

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
 * Product import (D-33; SCR-115, REQ-030, BR-AKT-001). Real database; session, IP and cache
 * refresh stubbed.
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

const csvFile = (text: string, name = "menu.csv") =>
  new File([new TextEncoder().encode(`﻿${text}`)], name, { type: "text/csv" });

describe("REQ-030: reading the sheet", () => {
  it("reads the template back: BOM, `;`, column labels as headers", async () => {
    const read = await readImportFile("sablon.csv", new TextEncoder().encode(importTemplateCsv()));
    expect(read.ok).toBe(true);
    const rows = read.ok ? tableRows(read.table) : null;
    expect(rows?.ok && rows.rows[0]).toMatchObject({
      ad: "Mercimek çorbası",
      bolum: "Çorbalar",
      fiyatlar: "120",
      enerji_kcal: "210",
    });
    expect(rows?.ok && rows.rows[1]?.fiyatlar).toBe("Küçük: 30 | Büyük: 45");
  });

  it("rejects a sheet without a name column and an unknown file type", async () => {
    expect(tableRows([["Fiyat"], ["120"]])).toEqual({ ok: false, error: "no_name_column" });
    expect(await readImportFile("menu.pdf", new Uint8Array([1]))).toEqual({
      ok: false,
      error: "type",
    });
  });
});

describe("REQ-030: product import", () => {
  let venue: TestVenue;
  let other: TestVenue;
  let base: MenuBase;
  let slug = "";
  const user = { manager: "", staff: "" };

  beforeAll(async () => {
    venue = await createVenue("akt-a");
    other = await createVenue("akt-b");
    base = await withVenue(venue.id, (tx) => createMenuBase(tx, venue.id));
    await withVenue(other.id, (tx) => createMenuBase(tx, other.id));
    await withVenue(venue.id, async (tx) => {
      const [row] = await tx
        .update(items)
        .set({ name: { tr: "Temel ürün", en: "Base dish" }, status: "published" })
        .where(eq(items.id, base.itemId))
        .returning({ slug: items.slug });
      slug = row!.slug;
      await tx.insert(itemPrices).values({
        venueId: venue.id,
        itemId: base.itemId,
        amountMinor: 9_000,
        isDefault: true,
      });
    });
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

  const sheet = () =>
    [
      "Kod;Ad;Bölüm;Tür;Durum;Fiyatlar;Alerjenler;Enerji (kcal)",
      `${slug};;;;;150;;`,
      ";Yeni çorba;Temel bölüm;Yemek;Yayında;Küçük: 80 | Büyük: 110;Süt, Gluten;250",
      ";Hayalet;Olmayan bölüm;Uzay yemeği;;abc;Kuantum;",
    ].join("\n");

  it("BR-AKT-001: a faulty row stops the whole file by default; valid-only applies the rest", async () => {
    signIn(user.manager);
    const upload = await uploadImport({ venueId: venue.id }, csvFile(sheet()));
    expect(upload.ok).toBe(true);
    const jobId = upload.ok ? upload.data.id : "";

    const view = await importJobView(venue.id, jobId);
    expect(view?.checks.map((check) => [check.line, check.action, check.values !== null])).toEqual([
      [2, "update", true],
      [3, "create", true],
      [4, "create", false],
    ]);
    expect(view?.checks[2]?.errors.map((error) => error.column).toSorted()).toEqual(
      ["alerjenler", "bolum", "fiyatlar", "tur"].toSorted(),
    );

    const all = await applyImport({ venueId: venue.id, jobId, kip: "all" });
    expect(all).toMatchObject({ ok: false, code: "BR-AKT-001" });
    const untouched = await withVenue(venue.id, (tx) =>
      tx
        .select({ amount: itemPrices.amountMinor })
        .from(itemPrices)
        .where(eq(itemPrices.itemId, base.itemId)),
    );
    expect(untouched.map((row) => row.amount)).toEqual([9_000]);

    const valid = await applyImport({ venueId: venue.id, jobId, kip: "valid" });
    expect(valid).toEqual({ ok: true, data: { created: 1, updated: 1, skipped: 1 } });

    const after = await withVenue(venue.id, async (tx) => ({
      base: await tx.select().from(items).where(eq(items.id, base.itemId)),
      basePrices: await tx
        .select({ amount: itemPrices.amountMinor })
        .from(itemPrices)
        .where(eq(itemPrices.itemId, base.itemId)),
      created: await tx.select().from(items).where(eq(items.slug, "yeni-corba")),
      batches: await tx.select({ rule: priceBatches.rule }).from(priceBatches),
    }));
    // the update kept what the row left empty (the English name), replaced the price
    expect(after.base[0]?.name).toEqual({ tr: "Temel ürün", en: "Base dish" });
    expect(after.basePrices.map((row) => row.amount)).toEqual([15_000]);
    expect(after.created[0]).toMatchObject({
      status: "published",
      allergens: ["gluten", "milk"].toSorted(),
      energyKcal: 250,
    });
    const placed = await withVenue(venue.id, (tx) =>
      tx
        .select({ sectionId: sectionItems.sectionId })
        .from(sectionItems)
        .where(eq(sectionItems.itemId, after.created[0]!.id)),
    );
    expect(placed).toEqual([{ sectionId: base.sectionId }]);
    expect(after.batches.filter((batch) => batch.rule !== null)).toEqual([
      { rule: { source: "import", jobId } },
    ]);

    // a job applies once
    expect(await applyImport({ venueId: venue.id, jobId, kip: "valid" })).toMatchObject({
      ok: false,
      code: "conflict",
    });
  });

  it("refuses another venue's job, a staff member and a bad file", async () => {
    signIn(user.manager);
    const upload = await uploadImport({ venueId: venue.id }, csvFile("Ad\nÇay"));
    const jobId = upload.ok ? upload.data.id : "";
    expect(await applyImport({ venueId: other.id, jobId, kip: "all" })).toMatchObject({
      ok: false,
      code: "notFound",
    });
    expect(await uploadImport({ venueId: venue.id }, csvFile("Fiyat\n120"))).toMatchObject({
      ok: false,
      code: "validation",
    });

    signIn(user.staff);
    expect(await applyImport({ venueId: venue.id, jobId, kip: "all" })).toMatchObject({
      ok: false,
      code: "forbidden",
    });

    signIn(user.manager);
    expect(await cancelImport({ venueId: venue.id, jobId })).toEqual({ ok: true, data: null });
    expect(await applyImport({ venueId: venue.id, jobId, kip: "all" })).toMatchObject({
      ok: false,
      code: "conflict",
    });
  });
});
