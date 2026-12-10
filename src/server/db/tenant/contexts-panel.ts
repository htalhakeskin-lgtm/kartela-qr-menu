import "server-only";

import { asc, eq, inArray, max } from "drizzle-orm";

import type { TenantTx } from "./scope";
import { contexts } from "./tables";

/**
 * QR contexts from the panel (D-31; SCR-114, REQ-028, BR-BGL-001). Inside a venueAction's
 * transaction (or withVenue for the print page); row level security limits every query.
 */
export type ContextRow = {
  id: string;
  code: string;
  kind: string;
  name: string;
  zone: string | null;
  sort: number;
};

const columns = {
  id: contexts.id,
  code: contexts.code,
  kind: contexts.kind,
  name: contexts.name,
  zone: contexts.zone,
  sort: contexts.sort,
};

export async function listContexts(tx: TenantTx): Promise<ContextRow[]> {
  return tx.select(columns).from(contexts).orderBy(asc(contexts.sort), asc(contexts.code));
}

export async function contextById(tx: TenantTx, id: string): Promise<ContextRow | null> {
  const [row] = await tx.select(columns).from(contexts).where(eq(contexts.id, id)).limit(1);
  return row ?? null;
}

/** Codes among these that the venue already uses. */
export async function takenContextCodes(
  tx: TenantTx,
  codes: readonly string[],
  except?: string,
): Promise<string[]> {
  if (codes.length === 0) return [];
  const rows = await tx
    .select({ id: contexts.id, code: contexts.code })
    .from(contexts)
    .where(inArray(contexts.code, [...codes]));
  return rows.filter((row) => row.id !== except).map((row) => row.code);
}

export type ContextValues = { code: string; kind: string; name: string; zone: string | null };

/** Appends contexts after the last one, in the given order. */
export async function insertContexts(
  tx: TenantTx,
  venueId: string,
  values: readonly ContextValues[],
): Promise<string[]> {
  if (values.length === 0) return [];
  const [last] = await tx.select({ sort: max(contexts.sort) }).from(contexts);
  const start = (last?.sort ?? -1) + 1;
  const rows = await tx
    .insert(contexts)
    .values(values.map((value, index) => ({ venueId, sort: start + index, ...value })))
    .returning({ id: contexts.id });
  return rows.map((row) => row.id);
}

export async function updateContext(
  tx: TenantTx,
  id: string,
  values: ContextValues,
): Promise<boolean> {
  const rows = await tx
    .update(contexts)
    .set(values)
    .where(eq(contexts.id, id))
    .returning({ id: contexts.id });
  return rows.length > 0;
}

export async function deleteContext(tx: TenantTx, id: string): Promise<boolean> {
  const rows = await tx.delete(contexts).where(eq(contexts.id, id)).returning({ id: contexts.id });
  return rows.length > 0;
}
