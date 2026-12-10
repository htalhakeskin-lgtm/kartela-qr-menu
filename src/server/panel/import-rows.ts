import "server-only";

import Papa from "papaparse";
import { readSheet } from "read-excel-file/node";

import { IMPORT_LIMITS } from "@/config/limits";
import { uiText } from "@/platform/i18n/ui";
import { ALLERGENS, ITEM_KINDS, ITEM_STATUSES } from "@/platform/menu/vocabulary";
import type { ItemRow, PriceRow, SectionChoice } from "@/server/db/tenant";

import { KIND_LABELS, PRICE_ROWS, STATUS_LABELS } from "./items";

/**
 * Product import rows (D-33; REQ-030, BR-AKT-001). A spreadsheet row becomes the fields of the
 * product form and is checked by the form's own parser (parseItemForm), so an imported product
 * meets exactly the rules of one typed in the panel. A row with a known code updates that product:
 * its empty cells keep the current values (translations included); a filled cell replaces them.
 */
export const IMPORT_COLUMNS = [
  {
    key: "kod",
    label: "Kod",
    help: "Kodu verilen ürün güncellenir (boş hücreler korunur); boşsa yeni ürün eklenir.",
  },
  { key: "ad", label: "Ad", help: "Türkçe ad; yeni üründe zorunlu." },
  { key: "bolum", label: "Bölüm", help: "Bölümün adı; iki menüde aynı adla varsa Menü / Bölüm." },
  { key: "tur", label: "Tür", help: "Yemek, İçecek, Çekirdek, Set ya da Tadım." },
  { key: "durum", label: "Durum", help: "Yayında, Taslak ya da Arşivde; yeni üründe Taslak." },
  { key: "fiyatlar", label: "Fiyatlar", help: "120 ya da Küçük: 90 | Büyük: 110" },
  { key: "aciklama", label: "Açıklama", help: "" },
  { key: "bilesenler", label: "Bileşenler", help: "" },
  { key: "alerjenler", label: "Alerjenler", help: "Virgülle: Gluten, Süt" },
  { key: "eser_miktar", label: "Eser miktar", help: "Virgülle; içerebileceği alerjenler." },
  { key: "enerji_kcal", label: "Enerji (kcal)", help: "" },
  { key: "porsiyon_g", label: "Porsiyon (g)", help: "" },
  { key: "hacim_ml", label: "Hacim (ml)", help: "" },
] as const;
export type ImportColumn = (typeof IMPORT_COLUMNS)[number]["key"];
export const COLUMN_LABELS = Object.fromEntries(
  IMPORT_COLUMNS.map((column) => [column.key, column.label]),
) as Record<ImportColumn, string>;

const norm = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR");
const headerKey = (value: string) =>
  norm(value)
    .replace(/[()]/g, "")
    .replace(/[\s-]+/g, "_")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");

/** Header aliases: the column key, its label ("Enerji (kcal)") and the label's plain form. */
const HEADERS = new Map<string, ImportColumn>(
  IMPORT_COLUMNS.flatMap((column) => [
    [headerKey(column.key), column.key],
    [headerKey(column.label), column.key],
  ]),
);

export type ImportFileError = "type" | "size" | "empty" | "no_name_column" | "too_many_rows";
export const IMPORT_FILE_MESSAGES: Record<ImportFileError, string> = {
  type: "CSV ya da XLSX dosyası seçin.",
  size: `Dosya en çok ${String(IMPORT_LIMITS.maxBytes / 1_000_000)} MB olabilir.`,
  empty: "Dosyada satır bulunamadı.",
  no_name_column: "İlk satırda sütun adları olmalı; en azından “Ad” sütunu gerekli.",
  too_many_rows: `Tek dosyada en çok ${String(IMPORT_LIMITS.maxRows)} ürün olabilir.`,
};

const cell = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value).trim();
  return "";
};

/** The sheet's cells: CSV (any common delimiter, UTF-8 with or without BOM) or the first XLSX sheet. */
export async function readImportFile(
  name: string,
  bytes: Uint8Array,
): Promise<{ ok: true; table: string[][] } | { ok: false; error: ImportFileError }> {
  if (bytes.byteLength > IMPORT_LIMITS.maxBytes) return { ok: false, error: "size" };
  const lower = name.toLocaleLowerCase("en-US");
  if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
    const text = new TextDecoder("utf-8").decode(bytes).replace(/^﻿/, "");
    const parsed = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
    return { ok: true, table: parsed.data.map((row) => row.map(cell)) };
  }
  if (lower.endsWith(".xlsx")) {
    try {
      const rows = await readSheet(Buffer.from(bytes));
      return { ok: true, table: rows.map((row) => row.map(cell)) };
    } catch {
      return { ok: false, error: "type" };
    }
  }
  return { ok: false, error: "type" };
}

/** Header row → one object per data row, keyed by column; unknown columns are left out. */
export function tableRows(
  table: readonly string[][],
): { ok: true; rows: Record<string, string>[] } | { ok: false; error: ImportFileError } {
  const nonEmpty = table.filter((row) => row.some((value) => value !== ""));
  const [header, ...data] = nonEmpty;
  if (!header || data.length === 0) return { ok: false, error: "empty" };
  const keys = header.map((title) => HEADERS.get(headerKey(title)) ?? null);
  if (!keys.includes("ad")) return { ok: false, error: "no_name_column" };
  if (data.length > IMPORT_LIMITS.maxRows) return { ok: false, error: "too_many_rows" };
  return {
    ok: true,
    rows: data.map((row) => {
      const entry: Record<string, string> = {};
      keys.forEach((key, index) => {
        const value = row[index] ?? "";
        if (key && value) entry[key] = value.slice(0, 2000);
      });
      return entry;
    }),
  };
}

/** The template: column labels and two example rows, `;`-separated with a BOM so Excel opens it. */
export function importTemplateCsv(): string {
  const rows = [
    IMPORT_COLUMNS.map((column) => column.label),
    [
      "",
      "Mercimek çorbası",
      "Çorbalar",
      "Yemek",
      "Yayında",
      "120",
      "Kırmızı mercimek, havuç ve tereyağı.",
      "Kırmızı mercimek, soğan, havuç, tereyağı",
      "Süt",
      "Gluten",
      "210",
      "300",
      "",
    ],
    [
      "",
      "Çay",
      "İçecekler",
      "İçecek",
      "Yayında",
      "Küçük: 30 | Büyük: 45",
      "",
      "",
      "",
      "",
      "2",
      "",
      "100",
    ],
  ];
  return `﻿${Papa.unparse(rows, { delimiter: ";" })}\r\n`;
}

/* ---------------------------------------------------------------- row → form fields */

type Fields = Record<string, unknown>;

/** The form fields of a stored product (the starting point of an updating row). */
export function itemFields(detail: {
  item: ItemRow;
  prices: PriceRow[];
  sectionIds: string[];
}): Fields {
  const { item } = detail;
  const fields: Fields = {
    tur: item.kind,
    durum: item.status,
    alerjen: item.allergens,
    eser: item.mayContain,
    diyet: item.diets,
    acilik: String(item.spiceLevel),
    enerji: item.energyKcal === null ? "" : String(item.energyKcal),
    porsiyon: item.portionG === null ? "" : String(item.portionG),
    hacim: item.volumeMl === null ? "" : String(item.volumeMl),
    bolum: [...detail.sectionIds],
  };
  const texts = { ad: item.name, aciklama: item.description, bilesen: item.ingredients };
  for (const [prefix, value] of Object.entries(texts)) {
    for (const [locale, text] of Object.entries(value ?? {})) {
      if (typeof text === "string") fields[`${prefix}_${locale}`] = text;
    }
  }
  detail.prices.forEach((price, index) => {
    fields[`fiyat${String(index)}Tutar`] = (price.amountMinor / 100).toFixed(2);
    fields[`fiyat${String(index)}Birim`] = price.unit;
    fields[`fiyat${String(index)}Etiket`] = price.label?.tr ?? "";
    if (price.isDefault) fields.varsayilan = String(index);
  });
  return fields;
}

const ALLERGEN_NAMES = uiText("tr").allergenNames;

function allergenList(value: string, column: ImportColumn, errors: RowErrors): string[] {
  const found: string[] = [];
  const unknown: string[] = [];
  for (const part of value.split(/[,;]/)) {
    const name = norm(part);
    if (!name) continue;
    const match = ALLERGENS.find(
      (allergen) => allergen === name || norm(ALLERGEN_NAMES[allergen]) === name,
    );
    if (match) found.push(match);
    else unknown.push(part.trim());
  }
  if (unknown.length > 0) {
    addError(errors, column, `Tanınmayan alerjen: ${unknown.join(", ")}.`);
  }
  return found;
}

export type RowErrors = Partial<Record<ImportColumn, string[]>>;
function addError(errors: RowErrors, column: ImportColumn, message: string) {
  (errors[column] ??= []).push(message);
}

function sectionFor(
  value: string,
  sections: readonly SectionChoice[],
  errors: RowErrors,
): string | null {
  const parts = value.split("/").map(norm);
  const name = parts.at(-1) ?? "";
  const menu = parts.length > 1 ? parts.slice(0, -1).join(" / ") : null;
  const matches = sections.filter(
    (section) => norm(section.name) === name && (menu === null || norm(section.menuName) === menu),
  );
  if (matches.length === 1) return matches[0]?.id ?? null;
  addError(
    errors,
    "bolum",
    matches.length === 0
      ? `Bölüm bulunamadı (${value}); önce Menüler sayfasında ekleyin.`
      : `Bu ad birden çok menüde var; “Menü / ${value}” biçiminde yazın.`,
  );
  return null;
}

/**
 * One row as product form fields over `base` (a new product: empty; an update: itemFields of the
 * product). Problems the form parser cannot see (unknown section, kind or allergen) are returned
 * here; the rest comes from parseItemForm.
 */
export function rowFields(
  row: Record<string, string>,
  base: Fields,
  sections: readonly SectionChoice[],
): { fields: Fields; errors: RowErrors } {
  const value = (key: ImportColumn) => row[key]?.trim() ?? "";
  // A filled price cell replaces every price line of the product.
  const fields: Fields = Object.fromEntries(
    Object.entries(base).filter(
      ([key]) => !(value("fiyatlar") && (key.startsWith("fiyat") || key === "varsayilan")),
    ),
  );
  const errors: RowErrors = {};

  if (value("ad")) fields.ad_tr = value("ad");
  if (value("aciklama")) fields.aciklama_tr = value("aciklama");
  if (value("bilesenler")) fields.bilesen_tr = value("bilesenler");
  if (value("enerji_kcal")) fields.enerji = value("enerji_kcal");
  if (value("porsiyon_g")) fields.porsiyon = value("porsiyon_g");
  if (value("hacim_ml")) fields.hacim = value("hacim_ml");

  if (value("tur")) {
    const kind = ITEM_KINDS.find(
      (entry) => entry === value("tur") || norm(KIND_LABELS[entry]) === norm(value("tur")),
    );
    if (kind) fields.tur = kind;
    else addError(errors, "tur", "Tür Yemek, İçecek, Çekirdek, Set ya da Tadım olmalı.");
  }
  if (value("durum")) {
    const status = ITEM_STATUSES.find(
      (entry) => entry === value("durum") || norm(STATUS_LABELS[entry]) === norm(value("durum")),
    );
    if (status) fields.durum = status;
    else addError(errors, "durum", "Durum Yayında, Taslak ya da Arşivde olmalı.");
  }
  if (value("alerjenler")) fields.alerjen = allergenList(value("alerjenler"), "alerjenler", errors);
  if (value("eser_miktar")) fields.eser = allergenList(value("eser_miktar"), "eser_miktar", errors);

  if (value("bolum")) {
    const sectionId = sectionFor(value("bolum"), sections, errors);
    const current = Array.isArray(fields.bolum) ? (fields.bolum as string[]) : [];
    if (sectionId && !current.includes(sectionId)) fields.bolum = [...current, sectionId];
  }

  if (value("fiyatlar")) {
    const lines = value("fiyatlar")
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean);
    if (lines.length > PRICE_ROWS) {
      addError(errors, "fiyatlar", `En çok ${String(PRICE_ROWS)} fiyat satırı olabilir.`);
    }
    lines.slice(0, PRICE_ROWS).forEach((line, index) => {
      const colon = line.lastIndexOf(":");
      const label = colon > 0 ? line.slice(0, colon).trim() : "";
      const amount = colon > 0 ? line.slice(colon + 1).trim() : line;
      fields[`fiyat${String(index)}Tutar`] = amount;
      fields[`fiyat${String(index)}Birim`] = label ? "size" : "portion";
      fields[`fiyat${String(index)}Etiket`] = label;
    });
    fields.varsayilan = "0";
  }
  return { fields, errors };
}

/** parseItemForm's input names → template columns, for the row's error report. */
export function columnOfField(field: string): ImportColumn {
  if (field.startsWith("ad_")) return "ad";
  if (field.startsWith("aciklama_")) return "aciklama";
  if (field.startsWith("bilesen_")) return "bilesenler";
  if (field === "enerji") return "enerji_kcal";
  if (field === "porsiyon") return "porsiyon_g";
  if (field === "hacim") return "hacim_ml";
  if (field.startsWith("fiyat")) return "fiyatlar";
  return "ad";
}
