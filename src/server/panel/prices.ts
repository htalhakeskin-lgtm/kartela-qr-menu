import "server-only";

import { z } from "zod";

import { PRICE_HISTORY_PAGE } from "@/config/limits";
import { formatMoney, formatNumber } from "@/lib/format";
import { parseMoney } from "@/lib/money";
import { fail, type FieldErrors, ok } from "@/lib/result";
import type { Translated } from "@/platform/i18n/fallback";
import {
  applyPriceRule,
  type BulkPriceRule,
  parsePercent,
  PERCENT_RANGE,
  PRICE_ROUNDINGS,
  type PriceRounding,
} from "@/platform/menu/bulk-price";
import { venueAction, type VenueContext } from "@/server/action";
import {
  applyPriceWrites,
  insertPriceBatch,
  listPriceBatches,
  markPriceBatchReverted,
  priceBatchDetail,
  type PriceBatchRow,
  type PriceLine,
  priceLinesIn,
  priceSections,
  type PriceWrite,
  recordAudit,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import { userDirectory } from "./users";

/**
 * SCR-113 (D-30; QR-27, REQ-027, BR-FYT-003, BR-FYT-004): bulk price update with a preview, the
 * price history (bulk updates, single edits, undos) and the undo of a bulk update. The preview and
 * the update read the same lines with the same rule; the update writes in one transaction.
 */
export const ROUNDING_LABELS: Record<PriceRounding, string> = {
  none: "Yuvarlama yok",
  up1: "1 ₺'ye yukarı",
  up5: "5 ₺'ye yukarı",
  up10: "10 ₺'ye yukarı",
  end9: "9 ile biten fiyata",
};

export type BulkInput = { rule: BulkPriceRule; sectionIds: string[] };

const list = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : typeof value === "string" && value
      ? [value]
      : [];

/** The wizard's fields → a rule and its scope; field errors name the inputs. */
export function parseBulkForm(fields: Record<string, unknown>): {
  values: BulkInput | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const sectionIds = list(fields.bolum).filter((id) => z.uuid().safeParse(id).success);
  if (sectionIds.length === 0) errors.bolum = ["En az bir bölüm seçin."];
  const rounding = PRICE_ROUNDINGS.find((entry) => entry === fields.yuvarlama) ?? "none";
  const raw = typeof fields.deger === "string" ? fields.deger.trim() : "";
  let rule: BulkPriceRule | null = null;
  if (fields.tur === "tutar") {
    const deltaMinor = parseMoney(raw, { allowNegative: true });
    if (deltaMinor === null || deltaMinor === 0) {
      errors.deger = ["Tutarı 10 ya da -5,50 biçiminde girin; sıfır olamaz."];
    } else rule = { mode: "amount", deltaMinor, rounding };
  } else {
    const basisPoints = parsePercent(raw);
    if (basisPoints === null || basisPoints === 0) {
      errors.deger = ["Yüzdeyi 8 ya da -7,5 biçiminde girin; sıfır olamaz."];
    } else if (basisPoints < PERCENT_RANGE.min || basisPoints > PERCENT_RANGE.max) {
      errors.deger = ["Yüzde −90 ile +200 arasında olmalı."];
    } else rule = { mode: "percent", basisPoints, rounding };
  }
  if (!rule || Object.keys(errors).length > 0) return { values: null, errors };
  return { values: { rule, sectionIds }, errors };
}

const UNIT_SHORT: Record<string, string> = {
  half: "Yarım",
  per_100g: "100 g",
  per_kg: "1 kg",
  glass: "Kadeh",
  bottle: "Şişe",
  piece: "Adet",
};

/** "Filtre kahve · Büyük", "Mercimek çorbası · Yarım", or just the name for a plain portion. */
export function lineTitle(line: {
  itemName: Translated;
  label: Translated | null;
  unit: string | null;
}): string {
  const detail = line.label?.tr ?? (line.unit ? UNIT_SHORT[line.unit] : undefined);
  return detail ? `${line.itemName.tr} · ${detail}` : line.itemName.tr;
}

export type PreviewLine = { id: string; title: string; amountMinor: number; newMinor: number };

function preview(lines: PriceLine[], rule: BulkPriceRule): (PriceLine & PreviewLine)[] {
  return lines.map((line) => ({
    ...line,
    title: lineTitle(line),
    newMinor: applyPriceRule(line.amountMinor, rule),
  }));
}

/** "+%8 · 5 ₺'ye yukarı" / "−10,00 ₺ · Yuvarlama yok" */
export function describeRule(rule: Record<string, unknown> | null): string {
  if (!rule) return "";
  const key = PRICE_ROUNDINGS.find((entry) => entry === rule.rounding);
  const rounding = key ? ROUNDING_LABELS[key] : "";
  let change = "";
  if (rule.mode === "percent" && typeof rule.basisPoints === "number") {
    const sign = rule.basisPoints < 0 ? "−" : "+";
    change = `${sign}%${formatNumber(Math.abs(rule.basisPoints) / 100)}`;
  } else if (rule.mode === "amount" && typeof rule.deltaMinor === "number") {
    const sign = rule.deltaMinor < 0 ? "−" : "+";
    change = `${sign}${formatMoney(Math.abs(rule.deltaMinor))}`;
  }
  return [change, rounding].filter(Boolean).join(" · ");
}

const write = { permission: "prices.edit" as const };

/** The wizard's preview: nothing is written. */
export const previewBulkPrices = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseBulkForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const lines = preview(await priceLinesIn(ctx.tx, values.sectionIds), values.rule);
    return ok({
      lines: lines.map(({ id, title, amountMinor, newMinor }): PreviewLine => ({
        id,
        title,
        amountMinor,
        newMinor,
      })),
    });
  },
});

function audit(
  ctx: VenueContext,
  action: string,
  batchId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "price_batch",
    entityId: batchId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

export const applyBulkPrices = venueAction({
  ...write,
  refresh: ["menu"],
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseBulkForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const lines = preview(await priceLinesIn(ctx.tx, values.sectionIds), values.rule);
    const writes: PriceWrite[] = lines
      .filter((line) => line.newMinor !== line.amountMinor)
      .map((line) => ({
        itemPriceId: line.id,
        itemId: line.itemId,
        oldMinor: line.amountMinor,
        newMinor: line.newMinor,
      }));
    if (writes.length === 0) {
      return fail("validation", { message: "Bu kural hiçbir fiyatı değiştirmiyor." });
    }
    const batchId = await insertPriceBatch(ctx.tx, ctx.venueId, {
      kind: "bulk",
      actorId: ctx.session.user.id,
      rule: { ...values.rule, sectionIds: values.sectionIds },
    });
    const applied = await applyPriceWrites(ctx.tx, ctx.venueId, batchId, writes);
    await audit(ctx, "prices.bulk_applied", batchId, {
      rule: { from: null, to: describeRule(values.rule) },
      count: { from: null, to: applied.length },
    });
    return ok({ batchId, applied: applied.length });
  },
});

export type SkippedLine = { itemName: string; reason: "changed" | "removed" };

/** BR-FYT-004: only lines that still hold the batch's value go back; the rest are reported. */
export const revertBulkPrices = venueAction({
  ...write,
  refresh: ["menu"],
  schema: z.object({ venueId: z.uuid(), batchId: z.uuid() }),
  handler: async ({ batchId }, ctx) => {
    const detail = await priceBatchDetail(ctx.tx, batchId);
    if (!detail) return fail("notFound");
    if (detail.batch.kind !== "bulk") {
      return fail("validation", { message: "Yalnızca toplu güncelleme geri alınabilir." });
    }
    if (!(await markPriceBatchReverted(ctx.tx, batchId))) {
      return fail("conflict", { message: "Bu güncelleme zaten geri alındı." });
    }
    const skipped: SkippedLine[] = [];
    const writes: PriceWrite[] = [];
    for (const change of detail.changes) {
      if (change.currentMinor === null) {
        skipped.push({ itemName: change.itemName.tr, reason: "removed" });
      } else if (change.currentMinor !== change.newMinor) {
        skipped.push({ itemName: change.itemName.tr, reason: "changed" });
      } else {
        writes.push({
          itemPriceId: change.itemPriceId,
          itemId: change.itemId,
          oldMinor: change.newMinor,
          newMinor: change.oldMinor,
        });
      }
    }
    const revertId = await insertPriceBatch(ctx.tx, ctx.venueId, {
      kind: "revert",
      actorId: ctx.session.user.id,
      revertsId: batchId,
    });
    const applied = await applyPriceWrites(ctx.tx, ctx.venueId, revertId, writes);
    await audit(ctx, "prices.bulk_reverted", batchId, {
      count: { from: null, to: applied.length },
      skipped: { from: null, to: skipped.length },
    });
    return ok({ revertId, applied: applied.length, skipped });
  },
});

export const BATCH_KIND_LABELS: Record<string, string> = {
  bulk: "Toplu güncelleme",
  edit: "Ürün düzenleme",
  revert: "Geri alma",
};

export type PriceBatchView = PriceBatchRow & { actor: string; summary: string };

async function withActors(rows: PriceBatchRow[]): Promise<PriceBatchView[]> {
  const people = await userDirectory(
    rows.map((row) => row.actorId).filter((id): id is string => Boolean(id)),
  );
  return rows.map((row) => ({
    ...row,
    actor: row.actorId ? (people.get(row.actorId)?.name ?? "Silinmiş kullanıcı") : "Sistem",
    summary: describeRule(row.rule),
  }));
}

export async function pricesView(venueId: string) {
  const { sections, batches } = await withVenue(venueId, async (tx) => ({
    sections: await priceSections(tx),
    batches: await listPriceBatches(tx, PRICE_HISTORY_PAGE),
  }));
  return { sections, batches: await withActors(batches) };
}

export async function priceBatchView(venueId: string, batchId: string) {
  const detail = await withVenue(venueId, (tx) => priceBatchDetail(tx, batchId));
  if (!detail) return null;
  const [batch] = await withActors([detail.batch]);
  return batch ? { batch, changes: detail.changes } : null;
}
