import "server-only";

import type { FieldErrors } from "@/lib/result";
import type { Translated } from "@/platform/i18n/fallback";
import { LOCALES } from "@/platform/tenant/locales";

/**
 * A translated field from a panel form: one input per language named `{prefix}_{locale}`.
 * Turkish is the base language (plan §9: `tr` required); other languages are optional.
 */
export function translatedField(
  fields: Record<string, unknown>,
  prefix: string,
  errors: FieldErrors,
  options: { required: boolean; max: number },
): Translated | undefined {
  const values: Record<string, string> = {};
  for (const locale of LOCALES) {
    const raw = fields[`${prefix}_${locale}`];
    if (typeof raw !== "string") continue;
    const value = raw.trim();
    if (value.length > options.max) {
      errors[`${prefix}_${locale}`] = [`En çok ${String(options.max)} karakter.`];
    } else if (value) values[locale] = value;
  }
  if (!values.tr) {
    if (options.required || Object.keys(values).length > 0) {
      errors[`${prefix}_tr`] = ["Türkçe metin zorunlu; diğer diller ona eklenir."];
    }
    return undefined;
  }
  return values as Translated;
}
