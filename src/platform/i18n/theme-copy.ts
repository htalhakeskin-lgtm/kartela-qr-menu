import type { Locale } from "../tenant/locales";

/** A theme's own words (K-66): Turkish and English; other languages read the English. */
export const themeCopy = <T>(copy: { tr: T; en: T }, locale: Locale): T =>
  locale === "tr" ? copy.tr : copy.en;
