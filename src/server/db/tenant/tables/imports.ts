import { sql } from "drizzle-orm";
import { check, index, jsonb, pgTable, text, unique } from "drizzle-orm/pg-core";

import { createdAt, id, instant } from "../../columns";
import { tenantPolicy } from "../policy";
import { venueColumn } from "./checks";

/**
 * Product imports (D-33; REQ-030, BR-AKT-001): an uploaded CSV / XLSX kept as its cells, one
 * object per row keyed by template column. The preview and the apply step both validate these
 * cells against the venue as it is then (sections and products may change between the two), so
 * no validation result is stored; `result` records what applying did.
 */
export const importJobs = pgTable(
  "import_jobs",
  {
    id: id(),
    venueId: venueColumn(),
    fileName: text().notNull(),
    rows: jsonb().$type<Record<string, string>[]>().notNull(),
    /** pending → applied | cancelled */
    status: text().notNull().default("pending"),
    /** Who uploaded it (users.id); null after the account is removed. */
    actorId: text(),
    /** applied: { created, updated, skipped }. */
    result: jsonb().$type<{ created: number; updated: number; skipped: number }>(),
    appliedAt: instant(),
    ...createdAt,
  },
  (table) => [
    unique("ux_import_jobs_venue_id_id").on(table.venueId, table.id),
    index("ix_import_jobs_venue_created_at").on(table.venueId, table.createdAt),
    check("ck_import_jobs_status", sql`${table.status} in ('pending', 'applied', 'cancelled')`),
    tenantPolicy("import_jobs", table.venueId),
  ],
);
