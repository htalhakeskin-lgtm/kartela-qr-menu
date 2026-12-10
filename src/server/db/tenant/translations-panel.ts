import "server-only";

import { and, asc, eq, ne, sql } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";

import type { Translated } from "@/platform/i18n/fallback";
import type { Locale } from "@/platform/tenant/locales";

import type { TenantTx } from "./scope";
import { items, mediaAssets, menus, menuSections, optionGroups, options, stories } from "./tables";

/**
 * The translation screen (D-29; SCR-112, REQ-026): every translated field of the venue's content
 * in one list, and a save that writes one language of many fields at once. Fields are named by a
 * fixed register (kind + field), never by the form, so a forged name cannot reach another column.
 * Inside a venueAction's transaction; row level security limits every query to the venue.
 */
export const TRANSLATION_KINDS = [
  "menu",
  "section",
  "item",
  "group",
  "option",
  "story",
  "media",
] as const;
export type TranslationKind = (typeof TRANSLATION_KINDS)[number];

type FieldSpec = { column: AnyPgColumn; max: number; multiline?: boolean };
type KindSpec = {
  table: PgTable & { id: AnyPgColumn };
  fields: Record<string, FieldSpec>;
  /** Versioned rows: a translation bumps the version so an open editor's stale save is refused. */
  version?: AnyPgColumn;
};

const KINDS: Record<TranslationKind, KindSpec> = {
  menu: { table: menus, fields: { name: { column: menus.name, max: 60 } }, version: menus.version },
  section: {
    table: menuSections,
    fields: {
      name: { column: menuSections.name, max: 60 },
      description: { column: menuSections.description, max: 240, multiline: true },
    },
  },
  item: {
    table: items,
    fields: {
      name: { column: items.name, max: 80 },
      description: { column: items.description, max: 400, multiline: true },
      ingredients: { column: items.ingredients, max: 600, multiline: true },
      origin: { column: items.origin, max: 120 },
    },
    version: items.version,
  },
  group: { table: optionGroups, fields: { name: { column: optionGroups.name, max: 60 } } },
  option: { table: options, fields: { name: { column: options.name, max: 60 } } },
  story: {
    table: stories,
    fields: {
      title: { column: stories.title, max: 120 },
      summary: { column: stories.summary, max: 240, multiline: true },
      bodyMd: { column: stories.bodyMd, max: 20_000, multiline: true },
    },
    version: stories.version,
  },
  media: { table: mediaAssets, fields: { alt: { column: mediaAssets.alt, max: 160 } } },
};

export function translationField(kind: string, field: string): FieldSpec | null {
  if (!(TRANSLATION_KINDS as readonly string[]).includes(kind)) return null;
  return KINDS[kind as TranslationKind].fields[field] ?? null;
}

export type TranslationEntry = {
  kind: TranslationKind;
  id: string;
  field: string;
  /** Where the field lives, in Turkish: the item's name, the option's group … */
  owner: string;
  context: string | null;
  text: Translated;
  max: number;
  multiline: boolean;
};

type Row = { id: string; owner: Translated; context?: string | null } & Record<
  string,
  Translated | string | null | undefined
>;

function entries(kind: TranslationKind, rows: Row[]): TranslationEntry[] {
  const spec = KINDS[kind];
  return rows.flatMap((row) =>
    Object.entries(spec.fields).flatMap(([field, { max, multiline }]) => {
      const text = row[field];
      if (!text || typeof text !== "object" || !text.tr) return [];
      return [
        {
          kind,
          id: row.id,
          field,
          owner: row.owner.tr,
          context: row.context ?? null,
          text,
          max,
          multiline: multiline ?? false,
        },
      ];
    }),
  );
}

/** All translated fields that have Turkish text, in the panel's order (menus first, photos last). */
export async function translationEntries(tx: TenantTx): Promise<TranslationEntry[]> {
  // One transaction, one connection: the queries run one after another.
  const menuRows = await tx
    .select({ id: menus.id, owner: menus.name, name: menus.name })
    .from(menus)
    .orderBy(asc(menus.sort), asc(menus.slug));
  const sectionRows = await tx
    .select({
      id: menuSections.id,
      owner: menuSections.name,
      context: sql<string>`${menus.name}->>'tr'`,
      name: menuSections.name,
      description: menuSections.description,
    })
    .from(menuSections)
    .innerJoin(menus, eq(menus.id, menuSections.menuId))
    .orderBy(asc(menus.sort), asc(menuSections.sort));
  const itemRows = await tx
    .select({
      id: items.id,
      owner: items.name,
      name: items.name,
      description: items.description,
      ingredients: items.ingredients,
      origin: items.origin,
    })
    .from(items)
    .where(ne(items.status, "archived"))
    .orderBy(asc(items.createdAt));
  const groupRows = await tx
    .select({ id: optionGroups.id, owner: optionGroups.name, name: optionGroups.name })
    .from(optionGroups)
    .orderBy(asc(optionGroups.sort), asc(optionGroups.key));
  const optionRows = await tx
    .select({
      id: options.id,
      owner: options.name,
      context: sql<string>`${optionGroups.name}->>'tr'`,
      name: options.name,
    })
    .from(options)
    .innerJoin(optionGroups, eq(optionGroups.id, options.groupId))
    .orderBy(asc(optionGroups.sort), asc(options.sort));
  const storyRows = await tx
    .select({
      id: stories.id,
      owner: stories.title,
      title: stories.title,
      summary: stories.summary,
      bodyMd: stories.bodyMd,
    })
    .from(stories)
    .where(ne(stories.status, "archived"))
    .orderBy(asc(stories.sort), asc(stories.slug));
  const mediaRows = await tx
    .select({ id: mediaAssets.id, owner: mediaAssets.alt, alt: mediaAssets.alt })
    .from(mediaAssets)
    .orderBy(asc(mediaAssets.key));
  return [
    ...entries("menu", menuRows),
    ...entries("section", sectionRows),
    ...entries("item", itemRows),
    ...entries("group", groupRows),
    ...entries("option", optionRows),
    ...entries("story", storyRows),
    ...entries("media", mediaRows),
  ];
}

export type TranslationWrite = {
  kind: TranslationKind;
  id: string;
  field: string;
  /** Empty: the translation is removed and the page falls back to the default language. */
  text: string;
};

/**
 * Writes one language into each field; Turkish is never touched here (its editor is the record's
 * own page). Returns how many fields changed; a row that is gone or has no such text is skipped.
 */
export async function writeTranslations(
  tx: TenantTx,
  locale: Exclude<Locale, "tr">,
  writes: TranslationWrite[],
): Promise<number> {
  let changed = 0;
  for (const write of writes) {
    const spec = KINDS[write.kind];
    const field = spec.fields[write.field];
    if (!field) continue;
    const column = field.column;
    const next = write.text
      ? sql`${column} || jsonb_build_object(${locale}::text, ${write.text}::text)`
      : sql`${column} - ${locale}::text`;
    const current = write.text
      ? sql`${column}->>${locale}::text is distinct from ${write.text}::text`
      : sql`${column} ? ${locale}::text`;
    // KINDS uses the table objects' property names (name, bodyMd …), which set() expects.
    const set: Record<string, unknown> = { [write.field]: next };
    if (spec.version) set.version = sql`${spec.version} + 1`;
    const rows = await tx
      .update(spec.table)
      .set(set as never)
      .where(and(eq(spec.table.id, write.id), sql`${column} is not null`, current))
      .returning({ id: spec.table.id });
    changed += rows.length;
  }
  return changed;
}
