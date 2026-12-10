import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { verifyPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { z } from "zod";

import { SECRET_ATTEMPTS, SECRET_WINDOW_SECONDS } from "@/config/limits";
import { env } from "@/lib/env";
import { fail, ok, type Result } from "@/lib/result";
import { publicAction } from "@/server/action";
import { db } from "@/server/db/client";
import { venues } from "@/server/db/schema";
import { menuAccessOf, withVenue } from "@/server/db/tenant";
import { consumeRateLimit } from "@/server/rate-limit";
import { hashKey } from "@/server/request";

import { venueContents } from "../../../content/mekanlar/icerik";

/**
 * The password menu's gate (SCR-006; REQ-033, BR-GZL-001, K-60). The static menu carries only the
 * menu's name; its content is rendered per request on /gizli/{bolum} once the guest has given the
 * password. The password is checked here, never in the browser: five tries per ten minutes for an
 * address and menu (the key is a salted hash, no IP is stored). A right password sets a session
 * cookie (no expiry: it ends with the browser) whose value is an HMAC over the venue, the menu and
 * the current password hash, so changing the password closes every open session at once.
 */

type SecretMenu = { venueId: string; menuId: string; passwordHash: string };

async function secretMenu(venueSlug: string, menuSlug: string): Promise<SecretMenu | null> {
  const [venue] = await db
    .select({ id: venues.id, status: venues.status })
    .from(venues)
    .where(eq(venues.slug, venueSlug))
    .limit(1);
  if (!venue || venue.status !== "active") return null;
  const menu = await withVenue(venue.id, (tx) => menuAccessOf(tx, menuSlug));
  if (!menu || menu.access !== "password" || !menu.passwordHash) return null;
  return { venueId: venue.id, menuId: menu.id, passwordHash: menu.passwordHash };
}

export function secretCookieName(menuSlug: string): string {
  return `kt-gizli-${menuSlug}`;
}

function seal(venueSlug: string, menu: SecretMenu): string {
  return createHmac("sha256", `${env.BETTER_AUTH_SECRET}:secret-menu`)
    .update(`${venueSlug}:${menu.menuId}:${menu.passwordHash}`)
    .digest("base64url");
}

export type SecretState = "missing" | "locked" | "open";

/** Is the menu a password menu of this venue, and has this browser opened it in this session? */
export async function secretMenuState(venueSlug: string, menuSlug: string): Promise<SecretState> {
  const menu = await secretMenu(venueSlug, menuSlug);
  if (!menu) return "missing";
  const given = (await cookies()).get(secretCookieName(menuSlug))?.value ?? "";
  const expected = seal(venueSlug, menu);
  const open =
    given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  return open ? "open" : "locked";
}

/** Demo venues only: the content file's password, printed under the form as a hint. */
export function demoPasswordHint(venueSlug: string, menuSlug: string): string | null {
  const menu = venueContents[venueSlug]?.menu.menus.find((entry) => entry.slug === menuSlug);
  return menu && "password" in menu && typeof menu.password === "string" ? menu.password : null;
}

const slug = z.string().regex(/^[a-z0-9-]{1,64}$/);
const schema = z.object({ mekan: slug, bolum: slug, sifre: z.string().min(1).max(64) });

/**
 * The rate limit is taken here rather than through publicAction's option: the key must name the
 * menu and must not hold the raw address (BR-IST-001's rule applies to every visitor record).
 */
export const unlockSecretMenu = publicAction({
  schema,
  handler: async ({ mekan, bolum, sifre }, ctx): Promise<Result<null>> => {
    const limit = await consumeRateLimit(
      { key: "gizli", limit: SECRET_ATTEMPTS, windowSeconds: SECRET_WINDOW_SECONDS },
      hashKey(`${mekan}:${bolum}:${ctx.ip}`),
      ctx.now,
    );
    if (!limit.allowed) {
      const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      return fail("rateLimited", { message: String(minutes) });
    }
    const menu = await secretMenu(mekan, bolum);
    if (!menu) return fail("notFound");
    if (!(await verifyPassword({ hash: menu.passwordHash, password: sifre }))) {
      return fail("BR-GZL-001", { fieldErrors: { sifre: ["wrong"] } });
    }
    const secure = (await headers()).get("x-forwarded-proto") === "https";
    (await cookies()).set(secretCookieName(bolum), seal(mekan, menu), {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
    });
    return ok(null);
  },
});

/** Shape check for tests and the gate: the menu slug is a plain slug. */
export function isMenuSlug(value: string): boolean {
  return slug.safeParse(value).success;
}
