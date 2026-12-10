import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, unique, uniqueIndex } from "drizzle-orm/pg-core";

// Relative: drizzle-kit loads the schema without the tsconfig path alias.
import { CONTEXT_KINDS } from "../../../../platform/menu/vocabulary";
import { id, timestamps } from "../../columns";
import { tenantPolicy } from "../policy";
import { list, venueColumn } from "./checks";

/**
 * QR contexts (D-31; REQ-028, BR-BGL-001): a table, room, sunbed or zone with the short code its
 * QR carries (`?b=M12`). The visitor page resolves the code in the browser against this list
 * (ADR-0005); an unknown code is ignored. Menus limited to contexts name codes (menus.contexts).
 */
export const contexts = pgTable(
  "contexts",
  {
    id: id(),
    venueId: venueColumn(),
    /** In the QR address; letters, digits and dashes, case kept (M12, O-204). */
    code: text().notNull(),
    kind: text().notNull().default("table"),
    /** What follows the kind on the card and the page: "12" → "Masa 12" / "Table 12". */
    name: text().notNull(),
    /** Optional grouping (Bahçe, Teras) for the list and the cards. */
    zone: text(),
    sort: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    unique("ux_contexts_venue_id_id").on(table.venueId, table.id),
    uniqueIndex("ux_contexts_venue_code").on(table.venueId, table.code),
    index("ix_contexts_venue_sort").on(table.venueId, table.sort),
    check("ck_contexts_kind", sql`${table.kind} in (${list(CONTEXT_KINDS)})`),
    check("ck_contexts_code", sql`${table.code} ~ '^[A-Za-z0-9-]{1,16}$'`),
    check("ck_contexts_name", sql`length(trim(${table.name})) between 1 and 40`),
    tenantPolicy("contexts", table.venueId),
  ],
);
