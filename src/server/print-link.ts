import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { PRINT_LINK_TTL_MINUTES } from "@/config/limits";
import { env } from "@/lib/env";

/**
 * Signed print links (SCR-012, REQ-028): the QR cards are rendered on the venue's tree in its
 * theme, but they list every table code, so the page opens only with a token the panel signed for
 * that venue: `{expiry}.{hmac}`, valid for P-11 minutes. No session crosses domains.
 */
const key = () => `${env.BETTER_AUTH_SECRET}:qr-print`;

function signature(venueSlug: string, expires: number): string {
  return createHmac("sha256", key())
    .update(`qr-print:${venueSlug}:${String(expires)}`)
    .digest("base64url");
}

export function signPrintToken(venueSlug: string, now: Date = new Date()): string {
  const expires = Math.floor(now.getTime() / 1000) + PRINT_LINK_TTL_MINUTES * 60;
  return `${String(expires)}.${signature(venueSlug, expires)}`;
}

export function verifyPrintToken(
  venueSlug: string,
  token: string,
  now: Date = new Date(),
): boolean {
  const match = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return false;
  const expires = Number.parseInt(match[1] ?? "0", 10);
  if (expires < Math.floor(now.getTime() / 1000)) return false;
  const given = Buffer.from(match[2] ?? "");
  const expected = Buffer.from(signature(venueSlug, expires));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
