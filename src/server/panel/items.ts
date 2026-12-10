import "server-only";

import { z } from "zod";

import { parseMoney } from "@/lib/money";
import { fail, type FieldErrors, ok } from "@/lib/result";
import { slugify, toSearchKey } from "@/lib/text";
import { infoGaps } from "@/platform/menu/completeness";
import { PRICE_UNITS, priceProblems, type PriceUnit } from "@/platform/menu/price";
import { ALLERGENS, DIETS, ITEM_KINDS, ITEM_STATUSES } from "@/platform/menu/vocabulary";
import { venueAction, type VenueContext } from "@/server/action";
import {
  insertItem,
  insertPriceBatch,
  itemDetail,
  type ItemListRow,
  itemSlugTaken,
  type ItemValues,
  listItems,
  type PriceRow,
  recordAudit,
  recordPriceChanges,
  replacePrices,
  type SectionChoice,
  sectionChoices,
  setItemSections,
  updateItem,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import { translatedField } from "./form-text";

/**
 * Products (SCR-105, SCR-106; REQ-024, REQ-005, BR-FYT-001…002, BR-YSL-005): the list with search
 * and filters, and the first edit tabs — general, prices, product information, sections. Managers
 * and owners (`content.edit`); each save is versioned, audited and refreshes only this venue's
 * menu pages. Photos, relations and options follow in D-25 / D-26.
 */
export const KIND_LABELS: Record<(typeof ITEM_KINDS)[number], string> = {
  dish: "Yemek",
  drink: "İçecek",
  bean: "Çekirdek",
  set: "Set",
  tasting: "Tadım",
};
export const STATUS_LABELS: Record<(typeof ITEM_STATUSES)[number], string> = {
  draft: "Taslak",
  published: "Yayında",
  archived: "Arşivde",
};
export const UNIT_LABELS: Record<PriceUnit, string> = {
  portion: "Porsiyon",
  size: "Boy / çeşit (etiket zorunlu)",
  half: "Yarım porsiyon",
  per_100g: "100 g",
  per_kg: "1 kg",
  glass: "Kadeh",
  bottle: "Şişe",
  piece: "Adet",
};
export const PRICE_ROWS = 6;

export type ItemFilters = { q?: string; bolum?: string; durum?: string; eksik?: boolean };

export type ItemListView = {
  items: (ItemListRow & { gaps: string[] })[];
  sections: SectionChoice[];
  total: number;
};

export async function itemsView(venueId: string, filters: ItemFilters): Promise<ItemListView> {
  return withVenue(venueId, async (tx) => {
    const all = await listItems(tx);
    const sections = await sectionChoices(tx);
    const needle = filters.q ? toSearchKey(filters.q) : "";
    const rows = all
      .map((item) => ({
        ...item,
        gaps:
          item.status === "published"
            ? infoGaps({
                kind: item.kind as never,
                ingredients: item.ingredients,
                energyKcal: item.energyKcal,
              })
            : [],
      }))
      .filter((item) => !needle || toSearchKey(`${item.name.tr} ${item.slug}`).includes(needle))
      .filter((item) => !filters.bolum || item.sectionIds.includes(filters.bolum))
      .filter((item) => !filters.durum || item.status === filters.durum)
      .filter((item) => !filters.eksik || item.gaps.length > 0);
    return { items: rows, sections, total: all.length };
  });
}

export async function itemEditView(venueId: string, itemId: string | null) {
  if (itemId !== null && !z.uuid().safeParse(itemId).success) return null;
  return withVenue(venueId, async (tx) => {
    const sections = await sectionChoices(tx);
    if (itemId === null) return { detail: null, sections };
    const detail = await itemDetail(tx, itemId);
    return detail ? { detail, sections } : null;
  });
}

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

function wholeNumber(raw: unknown, name: string, errors: FieldErrors, max: number): number | null {
  const value = text(raw);
  if (!value) return null;
  if (!/^\d+$/.test(value) || Number(value) > max) {
    errors[name] = [`0 ile ${String(max)} arasında tam sayı girin.`];
    return null;
  }
  return Number(value);
}

/** The edit form into stored values; errors name the form's inputs (SCR-106). */
export function parseItemForm(fields: Record<string, unknown>): {
  values: (ItemValues & { prices: PriceRow[]; sectionIds: string[] }) | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const name = translatedField(fields, "ad", errors, { required: true, max: 80 });
  const description = translatedField(fields, "aciklama", errors, { required: false, max: 400 });
  const ingredients = translatedField(fields, "bilesen", errors, { required: false, max: 600 });
  const kind = ITEM_KINDS.find((entry) => entry === fields.tur) ?? "dish";
  const status = ITEM_STATUSES.find((entry) => entry === fields.durum) ?? "draft";
  const allergens = ALLERGENS.filter((entry) => list(fields.alerjen).includes(entry));
  const mayContain = ALLERGENS.filter((entry) => list(fields.eser).includes(entry));
  const diets = DIETS.filter((entry) => list(fields.diyet).includes(entry));
  const spice = Number(text(fields.acilik) || "0");
  const spiceLevel = [0, 1, 2, 3].includes(spice) ? spice : 0;
  const energyKcal = wholeNumber(fields.enerji, "enerji", errors, 5000);
  const portionG = wholeNumber(fields.porsiyon, "porsiyon", errors, 10000);
  const volumeMl = wholeNumber(fields.hacim, "hacim", errors, 10000);

  const prices: PriceRow[] = [];
  const defaultIndex = text(fields.varsayilan);
  for (let index = 0; index < PRICE_ROWS; index += 1) {
    const amount = text(fields[`fiyat${String(index)}Tutar`]);
    if (!amount) continue;
    const minor = parseMoney(amount);
    if (minor === null) {
      errors[`fiyat${String(index)}Tutar`] = ["Tutarı 120 ya da 12,50 biçiminde girin."];
      continue;
    }
    const unit =
      PRICE_UNITS.find((entry) => entry === fields[`fiyat${String(index)}Birim`]) ?? "portion";
    const labelText = text(fields[`fiyat${String(index)}Etiket`]);
    prices.push({
      unit,
      label: labelText ? { tr: labelText } : null,
      amountMinor: minor,
      isDefault: defaultIndex === String(index),
    });
  }
  const first = prices[0];
  if (first && !prices.some((price) => price.isDefault)) first.isDefault = true;
  const problems = priceProblems(prices);
  if (status === "published" && problems.includes("empty")) {
    errors.fiyat0Tutar = ["Yayındaki üründe en az bir fiyat olmalı."];
  }
  if (problems.includes("kg_and_100g")) {
    errors.fiyat0Tutar = ["Aynı üründe hem 1 kg hem 100 g fiyatı olamaz (BR-FYT-002)."];
  }
  if (problems.includes("size_without_label")) {
    errors.fiyat0Tutar = ["Boy / çeşit satırında etiket zorunlu (ör. Küçük, Büyük)."];
  }

  if (!name || Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      kind,
      status,
      name,
      description: description ?? null,
      ingredients: ingredients ?? null,
      allergens,
      mayContain: mayContain.filter((entry) => !allergens.includes(entry)),
      diets,
      spiceLevel,
      energyKcal,
      portionG,
      volumeMl,
      prices,
      sectionIds: list(fields.bolum).filter((id) => z.uuid().safeParse(id).success),
    },
    errors,
  };
}

async function saveRest(
  ctx: VenueContext,
  itemId: string,
  values: { prices: PriceRow[]; sectionIds: string[] },
) {
  const known = new Set((await sectionChoices(ctx.tx)).map((section) => section.id));
  const changed = await replacePrices(ctx.tx, ctx.venueId, itemId, values.prices);
  if (changed.length > 0) {
    // A single edit joins the price history (REQ-027) as its own batch.
    const batchId = await insertPriceBatch(ctx.tx, ctx.venueId, {
      kind: "edit",
      actorId: ctx.session.user.id,
    });
    await recordPriceChanges(
      ctx.tx,
      ctx.venueId,
      batchId,
      changed.map((change) => ({ ...change, itemId })),
    );
  }
  await setItemSections(
    ctx.tx,
    ctx.venueId,
    itemId,
    values.sectionIds.filter((id) => known.has(id)),
  );
}

function audit(
  ctx: VenueContext,
  action: string,
  itemId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "item",
    entityId: itemId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

const write = { permission: "content.edit" as const, refresh: ["menu"] as const };

export const createItem = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseItemForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const base = slugify(values.name.tr) || "urun";
    let slug = base;
    for (let n = 2; await itemSlugTaken(ctx.tx, slug); n += 1) slug = `${base}-${String(n)}`;
    const { prices, sectionIds, ...itemValues } = values;
    const id = await insertItem(ctx.tx, ctx.venueId, slug, itemValues);
    await saveRest(ctx, id, { prices, sectionIds });
    await audit(ctx, "content.item_created", id, { name: { from: null, to: values.name.tr } });
    return ok({ id });
  },
});

export const saveItem = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), itemId: z.uuid(), surum: z.coerce.number().int() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseItemForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const before = await itemDetail(ctx.tx, input.itemId);
    if (!before) return fail("notFound");
    const { prices, sectionIds, ...itemValues } = values;
    if (!(await updateItem(ctx.tx, input.itemId, input.surum, itemValues))) return fail("conflict");
    await saveRest(ctx, input.itemId, { prices, sectionIds });
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const key of Object.keys(itemValues) as (keyof typeof itemValues)[]) {
      if (JSON.stringify(before.item[key]) !== JSON.stringify(itemValues[key])) {
        changes[key] = { from: before.item[key], to: itemValues[key] };
      }
    }
    const oldPrices = before.prices.map((price) => price.amountMinor).join(",");
    const newPrices = prices.map((price) => price.amountMinor).join(",");
    if (oldPrices !== newPrices) changes.prices = { from: oldPrices, to: newPrices };
    await audit(ctx, "content.item_updated", input.itemId, changes);
    const gaps =
      itemValues.status === "published"
        ? infoGaps({
            kind: itemValues.kind as never,
            ingredients: itemValues.ingredients,
            energyKcal: itemValues.energyKcal,
          })
        : [];
    return ok({ gaps });
  },
});
