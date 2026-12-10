import "server-only";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { localTime } from "@/platform/menu/clock";
import { getVenue } from "@/platform/tenant/registry";
import { db } from "@/server/db/client";
import { venues } from "@/server/db/schema";
import { countItemView, countScan, countSearchMiss, withVenue } from "@/server/db/tenant";

/**
 * The statistics beacon (D-34; REQ-031, BR-IST-001): one small JSON event from the menu page,
 * counted into the venue's aggregate rows. No cookie is read or set, no IP or user agent is kept.
 */
const slug = z.string().regex(/^[a-z][a-z0-9-]{1,30}$/);
export const statEvent = z.discriminatedUnion("t", [
  z.object({
    t: z.literal("scan"),
    m: slug,
    l: z.string().regex(/^[a-z]{2}$/),
    b: z
      .string()
      .regex(/^[A-Za-z0-9-]{1,16}$/)
      .optional(),
  }),
  z.object({ t: z.literal("view"), m: slug, i: z.uuid() }),
  z.object({ t: z.literal("miss"), m: slug, q: z.string().max(80) }),
]);
export type StatEvent = z.infer<typeof statEvent>;

/**
 * A missed search as it is counted: lower-cased (tr), single-spaced, 2–40 characters. Anything
 * that could be personal data is dropped: a run of digits (a phone or card number), an address
 * sign (@), a link.
 */
export function searchTerm(raw: string): string | null {
  const term = raw.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR");
  if (term.length < 2 || term.length > 40) return null;
  if (/\d{4,}|@|https?:|www\./.test(term)) return null;
  return term;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Counts one event; false when it is dropped (unknown venue, language, product or term). */
export async function recordStatEvent(event: StatEvent, now: Date = new Date()): Promise<boolean> {
  const record = getVenue(event.m);
  if (!record) return false;
  const [venue] = await db
    .select({ id: venues.id, timezone: venues.timezone, status: venues.status })
    .from(venues)
    .where(eq(venues.slug, event.m))
    .limit(1);
  if (!venue || venue.status !== "active") return false;
  const local = localTime(now, venue.timezone);
  const day = `${String(local.year)}-${pad(local.month)}-${pad(local.day)}`;

  if (event.t === "scan") {
    if (!(record.locales as readonly string[]).includes(event.l)) return false;
    await withVenue(venue.id, (tx) =>
      countScan(tx, venue.id, {
        day,
        hour: Math.floor(local.minutes / 60),
        contextCode: event.b ?? "",
        locale: event.l,
      }),
    );
    return true;
  }
  if (event.t === "view") {
    return withVenue(venue.id, (tx) => countItemView(tx, venue.id, { day, itemId: event.i }));
  }
  const term = searchTerm(event.q);
  if (!term) return false;
  await withVenue(venue.id, (tx) => countSearchMiss(tx, venue.id, { day, term }));
  return true;
}
