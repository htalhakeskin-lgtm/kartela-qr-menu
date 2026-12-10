import { describe, expect, it } from "vitest";

import { applyPriceRule, parsePercent } from "./bulk-price";

describe("BR-FYT-003: bulk price rule", () => {
  it("adds a percentage in whole kuruş, then rounds up to the step", () => {
    expect(applyPriceRule(9_000, { mode: "percent", basisPoints: 800, rounding: "none" })).toBe(
      9_720,
    );
    expect(applyPriceRule(9_000, { mode: "percent", basisPoints: 800, rounding: "up5" })).toBe(
      10_000,
    );
    expect(applyPriceRule(9_000, { mode: "percent", basisPoints: 800, rounding: "up1" })).toBe(
      9_800,
    );
    expect(applyPriceRule(12_345, { mode: "percent", basisPoints: 750, rounding: "up10" })).toBe(
      14_000,
    );
    // 12345 × 7,5 % = 925,875 kuruş → 926
    expect(applyPriceRule(12_345, { mode: "percent", basisPoints: 750, rounding: "none" })).toBe(
      13_271,
    );
  });

  it("rounds to a whole-lira price ending in 9", () => {
    const rule = { mode: "amount", deltaMinor: 0, rounding: "end9" } as const;
    expect(applyPriceRule(4_100, rule)).toBe(4_900);
    expect(applyPriceRule(4_900, rule)).toBe(4_900);
    expect(applyPriceRule(4_901, rule)).toBe(5_900);
    expect(applyPriceRule(5_000, rule)).toBe(5_900);
  });

  it("adds or removes a fixed amount and never goes below zero", () => {
    expect(applyPriceRule(9_000, { mode: "amount", deltaMinor: 1_000, rounding: "none" })).toBe(
      10_000,
    );
    expect(applyPriceRule(9_000, { mode: "percent", basisPoints: -1_000, rounding: "none" })).toBe(
      8_100,
    );
    expect(applyPriceRule(500, { mode: "amount", deltaMinor: -1_000, rounding: "up5" })).toBe(0);
  });

  it("keeps a free price free", () => {
    expect(applyPriceRule(0, { mode: "amount", deltaMinor: 1_000, rounding: "up5" })).toBe(0);
  });

  it("reads a percentage as basis points", () => {
    expect(parsePercent("8")).toBe(800);
    expect(parsePercent("%8")).toBe(800);
    expect(parsePercent("+7,5")).toBe(750);
    expect(parsePercent("-10")).toBe(-1_000);
    expect(parsePercent("0,25")).toBe(25);
    expect(parsePercent("7,555")).toBeNull();
    expect(parsePercent("on")).toBeNull();
    expect(parsePercent("")).toBeNull();
  });
});
