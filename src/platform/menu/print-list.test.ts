import { describe, expect, it } from "vitest";

import { printList, printListCount } from "./print-list";
import type { Menu, MenuItem, MenuSection } from "./types";
import { buildVenueView } from "./view";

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
