import { describe, expect, it } from "vitest";

import { printList, printListCount } from "./print-list";
import type { Menu, MenuItem, MenuSection } from "./types";
import {
  buildVenueView,
  isLockedMenu,
  menuVisibleIn,
  publicVenueView,
  secretMenuView,
} from "./view";

const item = (id: string, extra: Partial<MenuItem> = {}): MenuItem => ({
  id,
  slug: id,
  kind: "dish",
  name: { tr: `Ürün ${id}` },
  description: null,
  ingredients: null,
  allergens: [],
  mayContain: [],
  diets: [],
  spiceLevel: 0,
  energyKcal: null,
  nutrition: null,
  portionG: null,
  volumeMl: null,
  origin: null,
  attributes: {},
  alcohol: null,
  imageId: null,
  prices: [{ id: `${id}-p`, unit: "portion", amountMinor: 10000, label: null, isDefault: true }],
  optionGroups: [],
  optionRules: [],
  availability: null,
  pairings: [],
  suggestions: [],
  components: [],
  courses: [],
  ...extra,
});

const section = (id: string, items: MenuItem[], children: MenuSection[] = []): MenuSection => ({
  id,
  name: { tr: `Bölüm ${id}` },
  description: null,
  layoutHint: null,
  items: items.map((entry) => ({ item: entry, featured: false })),
  children,
});

const menu = (id: string, extra: Partial<Menu>): Menu => ({
  id,
  slug: id,
  kind: "all_day",
  name: { tr: `Menü ${id}` },
  schedule: null,
  outsideWindow: "dim",
  access: "public",
  contexts: [],
  sections: [],
  daily: [],
  ...extra,
});

const soup = item("corba");
const soldOut = item("pilav", {
  availability: {
    soldOutUntil: null,
    soldOutIndefinitely: true,
    dailyLimit: null,
    remaining: null,
    remainingOn: null,
    releaseTimes: [],
    seasons: null,
    outsideSeason: "dim",
  },
});
const sub = item("sutlac");
const secret = item("gizli");
const daily = item("taze-fasulye");
const loose = item("su");

const view = buildVenueView(
  {
    venue: {
      slug: "ornek",
      name: "Örnek Mekân",
      kind: "lokanta",
      mode: "demo",
      defaultLocale: "tr",
      locales: ["tr"],
      timeZone: "Europe/Istanbul",
    },
    menu: {
      menus: [
        menu("gun", {
          sections: [section("ana", [soup, soldOut], [section("tatli", [sub])])],
        }),
        // The same soup again in a second menu: printed once.
        menu("aksam", { sections: [section("aksam-ana", [soup])] }),
        menu("sef", { access: "password", sections: [section("sef-ozel", [secret])] }),
        menu("gunluk", { kind: "daily", daily: [{ onDate: "2026-12-10", itemId: daily.id }] }),
      ],
      items: [soup, soldOut, sub, secret, daily, loose],
    },
    stories: [],
    media: {},
  },
  "tr",
  { rtl: false },
);

describe("printList", () => {
  const list = printList(view);
  const ids = list.flatMap((entry) =>
    entry.sections.flatMap((part) => part.items.map((product) => product.id)),
  );

  it("BR-YSL-003: lists every published product once, sold-out and password menus included", () => {
    expect(ids.toSorted()).toEqual(
      [soup, soldOut, sub, secret, daily, loose].map((product) => product.id).toSorted(),
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(printListCount(list)).toBe(6);
  });

  it("keeps menu order, nests sub-sections and drops empty menus", () => {
    expect(list.map((entry) => entry.key)).toEqual(["gun", "sef", "gunluk", "rest"]);
    expect(list[0]?.sections.map((part) => [part.key, part.depth])).toEqual([
      ["ana", 0],
      ["tatli", 1],
    ]);
    expect(list[2]?.sections[0]?.items.map((product) => product.id)).toEqual([daily.id]);
    expect(list[3]?.title).toBeNull();
    expect(list[3]?.sections[0]?.items.map((product) => product.id)).toEqual([loose.id]);
  });
});

describe("BR-GZL-001: what a static page carries", () => {
  const open = publicVenueView(view);

  it("BR-GZL-001: a password menu keeps its name but not its sections or products", () => {
    const chef = open.menus.find((entry) => entry.slug === "sef")!;
    expect(chef.name.text).toBe("Menü sef");
    expect(chef.sections).toEqual([]);
    expect(isLockedMenu(chef)).toBe(true);
    expect(open.items.map((entry) => entry.id)).not.toContain(secret.id);
    expect(JSON.stringify(open)).not.toContain("Bölüm sef-ozel");
    // Products also placed in a public menu, and loose ones, stay.
    expect(open.items.map((entry) => entry.id)).toEqual(
      expect.arrayContaining([soup.id, sub.id, daily.id, loose.id]),
    );
  });

  it("K-25: the printed list is built from the full view and still prices the secret product", () => {
    expect(
      printList(view).flatMap((m) => m.sections.flatMap((s) => s.items.map((i) => i.id))),
    ).toContain(secret.id);
  });

  it("BR-GZL-001: behind the password the menu comes alone, with its own products", () => {
    const behind = secretMenuView(view, "sef")!;
    expect(behind.menus.map((entry) => entry.slug)).toEqual(["sef"]);
    expect(isLockedMenu(behind.menus[0]!)).toBe(false);
    expect(behind.items.map((entry) => entry.id)).toEqual([secret.id]);
    expect(secretMenuView(view, "gun")).toBeNull();
    expect(secretMenuView(view, "yok")).toBeNull();
  });

  it("is idempotent: the public view of the public view is the same", () => {
    expect(publicVenueView(open)).toStrictEqual(open);
  });
});

describe("BR-BGL-001: menus limited to QR contexts", () => {
  it("BR-BGL-001: shows an unlimited menu everywhere and a limited one only on its codes", () => {
    expect(menuVisibleIn({ contexts: [] }, null)).toBe(true);
    expect(menuVisibleIn({ contexts: [] }, "M1")).toBe(true);
    expect(menuVisibleIn({ contexts: ["B1", "B2"] }, "B2")).toBe(true);
    expect(menuVisibleIn({ contexts: ["B1", "B2"] }, "M1")).toBe(false);
    expect(menuVisibleIn({ contexts: ["B1"] }, null)).toBe(false);
  });
});
