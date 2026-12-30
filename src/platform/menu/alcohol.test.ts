import { describe, expect, it } from "vitest";

import { menuContentSchema } from "./content";

/** BR-YSL-004 (K-65): an alcoholic drink is listed, never promoted (Law 4250 art. 6). */
const beer = {
  slug: "bira",
  kind: "drink",
  name: { tr: "Bira" },
  volumeMl: 500,
  alcohol: { brand: "Rıhtım", abvTenths: 50 },
  prices: [{ amount: "240" }],
};
const olives = { slug: "zeytin", name: { tr: "Zeytin" }, prices: [{ amount: "100" }] };
const image = {
  source: "unsplash",
  url: "https://images.unsplash.com/photo-1",
  width: 2000,
  height: 2000,
  photographer: "A",
  sourcePage: "https://unsplash.com/photos/a",
  alt: { tr: "Bira" },
};
const menu = (items: unknown[], placed: unknown[] = ["bira"], images = {}) =>
  menuContentSchema.safeParse({
    images,
    items,
    menus: [{ slug: "m", name: { tr: "M" }, sections: [{ name: { tr: "B" }, items: placed }] }],
  }).success;

describe("BR-YSL-004: alcohol is a line of facts", () => {
  it("accepts brand, strength, volume and price", () => {
    expect(menu([beer])).toBe(true);
  });

  it.each([
    ["a photo", { image: "bira" }],
    ["a sales text", { description: { tr: "Buz gibi" } }],
    ["a pairing of its own", { pairings: [{ item: "zeytin" }] }],
    ["a missing volume", { volumeMl: undefined }],
  ])("rejects %s", (_name, change) => {
    expect(menu([{ ...beer, ...change }, olives], ["bira"], { bira: image })).toBe(false);
  });

  it("rejects a dish that suggests it and a featured place", () => {
    expect(menu([beer, { ...olives, pairings: [{ item: "bira" }] }])).toBe(false);
    expect(menu([beer], [{ item: "bira", featured: true }])).toBe(false);
  });
});
