import type { MenuContentInput, VenueInfoInput } from "../../src/platform/menu/content";
import type { Allergen, Diet } from "../../src/platform/menu/vocabulary";

/**
 * Short forms for the content files of the sample venues (D-41…D-54, K-64). Every text is
 * "Türkçe|English". They only build the input objects; the schema (src/platform/menu/content.ts)
 * validates them like any hand-written file.
 */
export type Item = MenuContentInput["items"][number];
type Images = NonNullable<MenuContentInput["images"]>;
type Prices = Item["prices"];
type Extra = Partial<Item>;

export function m(text: string): { tr: string; en: string } {
  const [tr, en, ...rest] = text.split("|");
  if (!tr || !en || rest.length > 0) throw new Error(`"Türkçe|English" bekleniyor: ${text}`);
  return { tr, en };
}

const words = <T extends string>(list: string) => list.split(" ").filter(Boolean) as T[];

/** "vegan" implies vegetarian and lactose-free; written out so the filters find the dish. */
function diets(list: string): Diet[] {
  const given = words<Diet>(list);
  return given.includes("vegan")
    ? [...new Set<Diet>([...given, "vegetarian", "lactose_free"])]
    : given;
}

const prices = (price: string | Prices): Prices =>
  typeof price === "string" ? [{ amount: price }] : price;

/** A dish: slug, name, description, ingredients, allergens, diets, kcal, grams, price. */
export function yemek(
  slug: string,
  name: string,
  description: string,
  ingredients: string,
  allergens: string,
  dietList: string,
  energyKcal: number,
  portionG: number,
  price: string | Prices,
  extra: Extra = {},
): Item {
  return {
    slug,
    name: m(name),
    description: m(description),
    ingredients: m(ingredients),
    allergens: words<Allergen>(allergens),
    diets: diets(dietList),
    energyKcal,
    portionG,
    prices: prices(price),
    ...extra,
  };
}

/** A drink without alcohol: the same order, volume in ml. */
export function icecek(
  slug: string,
  name: string,
  description: string,
  ingredients: string,
  allergens: string,
  dietList: string,
  energyKcal: number,
  volumeMl: number,
  price: string | Prices,
  extra: Extra = {},
): Item {
  const item = yemek(
    slug,
    name,
    description,
    ingredients,
    allergens,
    dietList,
    energyKcal,
    1,
    price,
    extra,
  );
  return { ...item, kind: "drink", portionG: undefined, volumeMl };
}

/**
 * An alcoholic drink (BR-YSL-004, K-65): brand, strength, volume and price only. No description,
 * photo or pairing: Law 4250 art. 6 forbids promotion in any form. The brands are fictional.
 */
export function alkol(
  slug: string,
  name: string,
  ingredients: string,
  allergens: string,
  energyKcal: number,
  volumeMl: number,
  brand: string,
  abvTenths: number,
  price: string | Prices,
): Item {
  return {
    slug,
    kind: "drink",
    name: m(name),
    ingredients: m(ingredients),
    allergens: words<Allergen>(allergens),
    energyKcal,
    volumeMl,
    alcohol: { brand, abvTenths },
    prices: prices(price),
  };
}

/** A named price line: ["Küçük|Small", "120"]; the first line is the default. */
export const boy = (...lines: [string, string][]): Prices =>
  lines.map(([label, amount]) => ({ unit: "size", label: m(label), amount }));

/** An Unsplash photo: CDN id, original size, photographer, page slug, alt text, focal point. */
export function foto(
  id: string,
  width: number,
  height: number,
  photographer: string,
  page: string,
  alt: string,
  focal: [number, number] = [50, 50],
): Images[string] {
  return {
    source: "unsplash",
    url: `https://images.unsplash.com/photo-${id}`,
    width,
    height,
    photographer,
    sourcePage: `https://unsplash.com/photos/${page}`,
    alt: m(alt),
    focal,
  };
}

/** The same hours for a list of ISO weekdays: saat("123456", "09:00", "22:00"). */
export function saat(days: string, open: string, close: string): VenueInfoInput["hours"] {
  return Object.fromEntries(Array.from(days, (day) => [day, [{ open, close }]]));
}

/** Question and answer pairs of the information page. */
export const sss = (...pairs: [string, string][]): VenueInfoInput["faq"] =>
  pairs.map(([q, a]) => ({ q: m(q), a: m(a) }));

/** The developer's line on every fictional venue (KURALLAR C, Demo). */
export const hat = { phone: "+905423115888", whatsapp: "+905423115888" } as const;
