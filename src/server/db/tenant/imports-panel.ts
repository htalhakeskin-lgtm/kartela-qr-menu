import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";

import type { TenantTx } from "./scope";
import { importJobs, items } from "./tables";

/**
 * Product imports from the panel (D-33; SCR-115, REQ-030). Inside a venueAction's transaction
 * (or withVenue for the pages); row level security limits every query to the acting venue.
 */
export type ImportJobRow = typeof importJobs.$inferSelect;
export type ImportResult = NonNullable<ImportJobRow["result"]>;

export async function insertImportJob(
  tx: TenantTx,
  venueId: string,
  job: { fileName: string; rows: Record<string, string>[]; actorId: string },
): Promise<string> {
  const [row] = await tx
    .insert(importJobs)
    .values({ venueId, ...job })
    .returning({ id: importJobs.id });
  if (!row) throw new Error("import job not written");
  return row.id;
}

export async function importJobById(tx: TenantTx, id: string): Promise<ImportJobRow | null> {
  const [row] = await tx.select().from(importJobs).where(eq(importJobs.id, id)).limit(1);
  return row ?? null;
}

export async function listImportJobs(
  tx: TenantTx,
  limit: number,
): Promise<Omit<ImportJobRow, "rows">[]> {
  return tx
    .select({
      id: importJobs.id,
      venueId: importJobs.venueId,
      fileName: importJobs.fileName,
      status: importJobs.status,
      actorId: importJobs.actorId,
      result: importJobs.result,
      appliedAt: importJobs.appliedAt,
      createdAt: importJobs.createdAt,
    })
    .from(importJobs)
    .orderBy(desc(importJobs.createdAt))
    .limit(limit);
}

/** Closes a pending job; false when it was already applied or cancelled (a second click). */
export async function closeImportJob(
  tx: TenantTx,
  id: string,
  outcome: { status: "applied"; result: ImportResult } | { status: "cancelled" },
): Promise<boolean> {
  const rows = await tx
    .update(importJobs)
    .set(
      outcome.status === "applied"
        ? { status: "applied", result: outcome.result, appliedAt: new Date() }
        : { status: "cancelled" },
    )
    .where(and(eq(importJobs.id, id), eq(importJobs.status, "pending")))
    .returning({ id: importJobs.id });
  return rows.length === 1;
}

/** Product ids by their codes (slugs), for rows that update an existing product. */
export async function itemIdsBySlug(
  tx: TenantTx,
  slugs: readonly string[],
): Promise<Map<string, string>> {
  if (slugs.length === 0) return new Map();
  const rows = await tx
    .select({ id: items.id, slug: items.slug })
    .from(items)
    .where(inArray(items.slug, [...slugs]));
  return new Map(rows.map((row) => [row.slug, row.id]));
}
