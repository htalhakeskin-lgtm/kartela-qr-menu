import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "@/server/db/client";
import { actionRateLimits } from "@/server/db/schema";
import { insertMenu, withVenue } from "@/server/db/tenant";
import { secretCookieName, secretMenuState, unlockSecretMenu } from "@/server/menu/secret";
import { hashKey } from "@/server/request";

import { createVenue, removeVenues, type TestVenue } from "../tenant/fixtures";

/**
 * BR-GZL-001 (SCR-006, K-60): the password menu's gate. Request headers and the cookie jar are
 * stubbed (Next.js request scope); the database, hashes and the rate limit counter are real.
 */
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({
      get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
      set: (name: string, value: string) => {
        jar.set(name, value);
      },
    }),
  headers: () => Promise.resolve(new Headers({ "x-forwarded-proto": "https" })),
}));
let ip = "198.51.100.7";
vi.mock("@/server/request", async (original) => ({
  ...(await original<typeof import("@/server/request")>()),
  clientIp: () => Promise.resolve(ip),
}));

describe("BR-GZL-001: the password menu's gate", () => {
  let venue: TestVenue;
  let other: TestVenue;

  beforeAll(async () => {
    [venue, other] = [await createVenue("gizli-a"), await createVenue("gizli-b")];
    const passwordHash = await hashPassword("defter");
    for (const target of [venue, other]) {
      await withVenue(target.id, (tx) =>
        insertMenu(tx, target.id, "barista-defteri", {
          name: { tr: "Barista defteri" },
          kind: "all_day",
          schedule: null,
          outsideWindow: "dim",
          access: "password",
          contexts: [],
          passwordHash,
        }),
      );
    }
    await withVenue(venue.id, (tx) =>
      insertMenu(tx, venue.id, "gun-boyu", {
        name: { tr: "Gün boyu" },
        kind: "all_day",
        schedule: null,
        outsideWindow: "dim",
        access: "public",
        contexts: [],
      }),
    );
  });

  afterAll(async () => {
    await removeVenues([venue.id, other.id]);
  });

  beforeEach(() => {
    jar.clear();
  });

  const unlock = (sifre: string, bolum = "barista-defteri", mekan = venue.slug) =>
    unlockSecretMenu({ mekan, bolum, sifre });

  it("BR-GZL-001: a wrong password is refused and opens nothing", async () => {
    ip = "198.51.100.10";
    expect(await unlock("yanlis")).toMatchObject({ ok: false, code: "BR-GZL-001" });
    expect(jar.size).toBe(0);
    expect(await secretMenuState(venue.slug, "barista-defteri")).toBe("locked");
  });

  it("BR-GZL-001: the right password opens the menu for this browser session only", async () => {
    ip = "198.51.100.11";
    expect(await unlock("defter")).toMatchObject({ ok: true });
    expect(jar.has(secretCookieName("barista-defteri"))).toBe(true);
    expect(await secretMenuState(venue.slug, "barista-defteri")).toBe("open");
    // The same cookie does not open the same menu of another venue.
    expect(await secretMenuState(other.slug, "barista-defteri")).toBe("locked");
    // A forged value does not open it either.
    jar.set(secretCookieName("barista-defteri"), "x".repeat(43));
    expect(await secretMenuState(venue.slug, "barista-defteri")).toBe("locked");
  });

  it("BR-GZL-001: a new password closes the sessions opened with the old one", async () => {
    ip = "198.51.100.12";
    await unlock("defter", "barista-defteri", other.slug);
    expect(await secretMenuState(other.slug, "barista-defteri")).toBe("open");
    const passwordHash = await hashPassword("yeni-sifre");
    await withVenue(other.id, async (tx) => {
      const { menus } = await import("@/server/db/tenant/tables");
      await tx.update(menus).set({ passwordHash }).where(eq(menus.slug, "barista-defteri"));
    });
    expect(await secretMenuState(other.slug, "barista-defteri")).toBe("locked");
  });

  it("BR-GZL-001: five tries per ten minutes for an address and menu; another address goes on", async () => {
    ip = "198.51.100.13";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(await unlock("yanlis")).toMatchObject({ code: "BR-GZL-001" });
    }
    const blocked = await unlock("defter");
    expect(blocked).toMatchObject({ ok: false, code: "rateLimited" });
    expect(jar.size).toBe(0);
    // The counter's key holds a salted hash, never the address.
    const rows = await db.select({ key: actionRateLimits.key }).from(actionRateLimits);
    expect(rows.some((row) => row.key.includes(ip))).toBe(false);
    expect(
      rows.some((row) => row.key.includes(hashKey(`${venue.slug}:barista-defteri:${ip}`))),
    ).toBe(true);

    ip = "198.51.100.14";
    expect(await unlock("defter")).toMatchObject({ ok: true });
  });

  it("a public menu, an unknown menu and an unknown venue have no gate", async () => {
    ip = "198.51.100.15";
    expect(await secretMenuState(venue.slug, "gun-boyu")).toBe("missing");
    expect(await secretMenuState(venue.slug, "yok")).toBe("missing");
    expect(await secretMenuState("t-yok", "barista-defteri")).toBe("missing");
    expect(await unlock("defter", "gun-boyu")).toMatchObject({ ok: false, code: "notFound" });
  });
});
