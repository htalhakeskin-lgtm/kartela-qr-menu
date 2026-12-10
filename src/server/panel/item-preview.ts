import "server-only";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { fail, ok } from "@/lib/result";
import { businessDate } from "@/platform/menu/availability";
import type { MenuItem } from "@/platform/menu/types";
import { buildVenueView, type ItemView } from "@/platform/menu/view";
import { isRtl } from "@/platform/tenant/registry";
import type { Locale, VenueKind } from "@/platform/tenant/registry-schema";
import { venueAction } from "@/server/action";
import { db } from "@/server/db/client";
import { venues } from "@/server/db/schema";
import { itemDetail, loadVenueMedia, loadVenueMenu } from "@/server/db/tenant";

import { parseItemForm } from "./items";

/**
 * Preview without saving (D-36; REQ-032, SCR-120, K-59): the edit form's values as the visitor's
 * page would show them. The same parser as the save checks the values; nothing is written. The
 * saved product (published or not) supplies what the form does not hold — photo, options,
 * relations, availability — and the venue's own builder turns it into the theme's ItemView.
 */
export const PREVIEW_ID = "onizleme";

/** Where the theme's preview page lives for a language: on the panel's own origin (/m/…). */
export function previewPath(slug: string, locale: string, defaultLocale: string): string {
  return locale === defaultLocale ? `/m/${slug}/onizleme` : `/m/${slug}/${locale}/onizleme`;
}

function blankItem(): MenuItem {
  return {
    id: PREVIEW_ID,
    slug: PREVIEW_ID,
    kind: "dish",
    name: { tr: "" },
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
    prices: [],
    optionGroups: [],
    optionRules: [],
    availability: null,
    pairings: [],
    suggestions: [],
    components: [],
    courses: [],
  };
}

export const previewItem = venueAction({
  permission: "content.edit",
  schema: z
    .object({ venueId: z.uuid(), itemId: z.uuid().optional(), onizlemeDil: z.string().optional() })
    .loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseItemForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const [venue] = await db.select().from(venues).where(eq(venues.id, ctx.venueId)).limit(1);
    if (!venue) return fail("notFound");
    const locales = venue.locales as Locale[];
    const defaultLocale = venue.defaultLocale as Locale;
    const locale = locales.find((entry) => entry === input.onizlemeDil) ?? defaultLocale;

    const menu = await loadVenueMenu(ctx.tx, ctx.venueId, {
      dailyFrom: businessDate(new Date(), venue.timezone),
    });
    const media = await loadVenueMedia(ctx.tx, ctx.venueId);
    let base = input.itemId ? menu.items.find((item) => item.id === input.itemId) : undefined;
    if (!base && input.itemId) {
      // A draft or archived product is not in the visitor's menu: its stored facts still count.
      const detail = await itemDetail(ctx.tx, input.itemId);
      if (!detail) return fail("notFound");
      const row = detail.item;
      base = {
        ...blankItem(),
        id: row.id,
        slug: row.slug,
        nutrition: row.nutrition ?? null,
        origin: row.origin ?? null,
        attributes: row.attributes,
        alcohol: row.alcohol ?? null,
        imageId: row.imageId ?? null,
      };
    }
    const item: MenuItem = {
      ...(base ?? blankItem()),
      kind: values.kind as MenuItem["kind"],
      name: values.name,
      description: values.description,
      ingredients: values.ingredients,
      allergens: values.allergens as MenuItem["allergens"],
      mayContain: values.mayContain as MenuItem["mayContain"],
      diets: values.diets as MenuItem["diets"],
      spiceLevel: values.spiceLevel as MenuItem["spiceLevel"],
      energyKcal: values.energyKcal,
      portionG: values.portionG,
      volumeMl: values.volumeMl,
      prices: values.prices.map((price, index) => ({
        ...price,
        id: `${PREVIEW_ID}-${String(index)}`,
      })),
    };

    const view = buildVenueView(
      {
        venue: {
          slug: venue.slug,
          name: venue.name,
          kind: venue.kind as VenueKind,
          mode: venue.mode === "live" ? "live" : "demo",
          defaultLocale,
          locales,
          timeZone: venue.timezone,
        },
        menu: { menus: [], items: [item] },
        stories: [],
        media,
      },
      locale,
      { rtl: isRtl(locale) },
    );
    const [preview] = view.items as [ItemView];
    return ok({ item: preview, path: previewPath(venue.slug, locale, defaultLocale) });
  },
});
