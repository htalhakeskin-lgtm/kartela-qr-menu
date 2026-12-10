import type { RateLimitRule } from "@/server/rate-limit";

/**
 * Business parameters with plan numbers (plan §9, P-…) so a rule can be found by search
 * (02-mimari §4). Values a venue edits belong in venue_settings instead.
 */

/** P-01 End of the business day in Europe/Istanbul: sold-out flags drop, daily counts reset, cron runs. */
export const DAY_END_HOUR = 4;

export const rateLimits = {
  /** P-02 Secret section password attempts (BR-GZL-001) */
  secretSection: { key: "secret-section", limit: 5, windowSeconds: 600 },
  /** Cookieless statistics beacon (BR-IST-001): per hashed IP, kept in memory only */
  statsBeacon: { key: "stats-beacon", limit: 120, windowSeconds: 60 },
  /** Panel uploads (P-08) */
  upload: { key: "upload", limit: 30, windowSeconds: 600 },
  /** P-09 Panel sign-in: per IP and per account (11-guvenlik §4: no lock-out, a rising wait) */
  signInIp: { key: "sign-in-ip", limit: 20, windowSeconds: 900 },
  signInAccount: { key: "sign-in-account", limit: 8, windowSeconds: 900 },
  /** P-09 Second step (TOTP / backup code), per IP; Better Auth also caps tries per challenge */
  twoFactor: { key: "two-factor", limit: 10, windowSeconds: 900 },
  /** P-10 Password reset requests, per IP and per address; invitation acceptance, per IP */
  passwordResetIp: { key: "password-reset-ip", limit: 10, windowSeconds: 900 },
  passwordResetAccount: { key: "password-reset-account", limit: 3, windowSeconds: 900 },
  invitationAccept: { key: "invitation-accept", limit: 10, windowSeconds: 900 },
} as const satisfies Record<string, RateLimitRule>;

/** P-03 How long the "Seçtiklerim" list is kept in the browser (BR-SEC-001). */
export const PICKS_TTL_HOURS = 24;

/** P-04 Statistics retention in months; the nightly job deletes older counters (K-58). */
export const STATS_RETENTION_MONTHS = 13;

/** P-05 Service worker image cache per venue. */
export const SW_IMAGE_CACHE_LIMIT = 60;

/** P-07 Minimum search length. */
export const SEARCH_MIN_CHARS = 2;

/** P-08 Upload limits. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_EDGE_PX = 2560;

/** P-10 Panel links sent by e-mail: password reset 30 minutes, invitation 7 days. */
export const PASSWORD_RESET_MINUTES = 30;
export const INVITATION_DAYS = 7;

/** P-06 Bulk price wizard's preselected rounding: up to the next 5 ₺ (BR-FYT-003). */
export const DEFAULT_PRICE_ROUNDING = "up5" as const;

/** Price history entries shown on the prices page (SCR-113). */
export const PRICE_HISTORY_PAGE = 30;

/** P-11 How long a signed QR card print link opened from the panel stays valid (SCR-012). */
export const PRINT_LINK_TTL_MINUTES = 60;

/** P-12 Product import (SCR-115, REQ-030): file size, rows per file, past jobs listed. */
export const IMPORT_LIMITS = { maxBytes: 1_000_000, maxRows: 500, history: 10 } as const;

/** P-02 Password menu (SCR-006, BR-GZL-001): tries per address and menu in a window. */
export const SECRET_ATTEMPTS = 5;
export const SECRET_WINDOW_SECONDS = 600;
