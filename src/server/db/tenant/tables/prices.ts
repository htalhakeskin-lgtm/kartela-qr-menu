import { sql } from "drizzle-orm";
import { check, foreignKey, index, jsonb, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";

import { createdAt, id, instant, money } from "../../columns";
import { tenantPolicy } from "../policy";
import { venueColumn } from "./checks";
import { items } from "./menu";

/**
 * Price history (D-30; REQ-027, BR-FYT-003, BR-FYT-004): every change of a price line belongs to a
 * batch: a bulk update, a single edit from the product form, or the undo of a bulk update. A line
 * keeps its id across product saves (updated in place), so history and undo can find it; it is
 * not a foreign key because a deleted line keeps its history (an undo then skips it).
 */
export const priceBatches = pgTable(
  "price_batches",
  {
    id: id(),
    venueId: venueColumn(),
    kind: text().notNull(),
    /** bulk: { mode, basisPoints | deltaMinor, rounding, sectionIds }; edit / revert: null. */
    rule: jsonb().$type<Record<string, unknown>>(),
    /** Who applied it (users.id); null after the account is removed. */
    actorId: text(),
    /** revert: the bulk batch it undid. */
    revertsId: uuid(),
    revertedAt: instant(),
    ...createdAt,
  },
  (table) => [
    unique("ux_price_batches_venue_id_id").on(table.venueId, table.id),
    foreignKey({
      name: "fk_price_batches_reverts",
      columns: [table.venueId, table.revertsId],
      foreignColumns: [table.venueId, table.id],
    }).onDelete("cascade"),
    index("ix_price_batches_venue_created_at").on(table.venueId, table.createdAt),
    check("ck_price_batches_kind", sql`${table.kind} in ('bulk', 'edit', 'revert')`),
    check(
      "ck_price_batches_reverts",
      sql`(${table.kind} = 'revert') = (${table.revertsId} is not null)`,
    ),
    tenantPolicy("price_batches", table.venueId),
  ],
);

export const priceChanges = pgTable(
  "price_changes",
  {
    id: id(),
    venueId: venueColumn(),
    batchId: uuid().notNull(),
    itemId: uuid().notNull(),
    itemPriceId: uuid().notNull(),
    oldMinor: money().notNull(),
    newMinor: money().notNull(),
    ...createdAt,
  },
  (table) => [
    foreignKey({
      name: "fk_price_changes_batch",
      columns: [table.venueId, table.batchId],
      foreignColumns: [priceBatches.venueId, priceBatches.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fk_price_changes_item",
      columns: [table.venueId, table.itemId],
      foreignColumns: [items.venueId, items.id],
    }).onDelete("cascade"),
    index("ix_price_changes_batch").on(table.venueId, table.batchId),
    index("ix_price_changes_line").on(table.venueId, table.itemPriceId, table.createdAt),
    check("ck_price_changes_amounts", sql`${table.oldMinor} >= 0 and ${table.newMinor} >= 0`),
    tenantPolicy("price_changes", table.venueId),
  ],
);
