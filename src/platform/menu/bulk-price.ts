/**
 * Bulk price update (BR-FYT-003, REQ-027): a percentage or a fixed amount, then a rounding rule;
 * every result is a whole number of kuruş and never below zero. Percentages are kept in basis
 * points (8 % = 800, 7,5 % = 750) so no step uses floating point beyond one rounded product.
 */
export const PRICE_ROUNDINGS = ["none", "up1", "up5", "up10", "end9"] as const;
export type PriceRounding = (typeof PRICE_ROUNDINGS)[number];

export type BulkPriceRule =
  | { mode: "percent"; basisPoints: number; rounding: PriceRounding }
  | { mode: "amount"; deltaMinor: number; rounding: PriceRounding };

/** Allowed range of a percentage change: −90 % … +200 %. */
export const PERCENT_RANGE = { min: -9_000, max: 20_000 } as const;

const STEP: Record<Exclude<PriceRounding, "none" | "end9">, number> = {
  up1: 100,
  up5: 500,
  up10: 1_000,
};

function round(minor: number, rounding: PriceRounding): number {
  if (rounding === "none") return minor;
  if (rounding === "end9") {
    // The smallest whole-lira price ending in 9 that is not below the amount: 41 → 49, 50 → 59.
    const lira = Math.ceil(minor / 100);
    return (lira + 9 - (lira % 10)) * 100;
  }
  const step = STEP[rounding];
  return Math.ceil(minor / step) * step;
}

/** The new amount of one price line under a rule. A zero price stays zero (free stays free). */
export function applyPriceRule(minor: number, rule: BulkPriceRule): number {
  if (minor === 0) return 0;
  const changed =
    rule.mode === "percent"
      ? minor +
        Math.sign(minor * rule.basisPoints) *
          Math.round(Math.abs(minor * rule.basisPoints) / 10_000)
      : minor + rule.deltaMinor;
  if (changed <= 0) return 0;
  return round(changed, rule.rounding);
}

/** "8", "+8", "-10", "7,5", "%8" → basis points; null when not a percentage with ≤ 2 decimals. */
export function parsePercent(input: string): number | null {
  const text = input.replace(/\s|%/g, "").replace(",", ".");
  const match = /^([+-]?)(\d{1,3})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const [, sign = "", whole = "0", fraction = ""] = match;
  const value = Number.parseInt(whole, 10) * 100 + Number.parseInt(fraction.padEnd(2, "0"), 10);
  return sign === "-" ? -value : value;
}
