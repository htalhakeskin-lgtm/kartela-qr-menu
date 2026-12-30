import { describe, expect, it } from "vitest";

import { hourRows, openState } from "./open-state";

const zone = "Europe/Istanbul";
const at = (value: string) => new Date(`${value}+03:00`);
const night = { open: "18:00", close: "02:00" };
const bar = { 2: [night], 3: [night], 6: [night] };

describe("openState (K-68)", () => {
  it("is open until closing time", () => {
    expect(openState(bar, at("2026-12-29T19:00:00"), zone)).toEqual({ open: true, until: "02:00" });
  });
  it("counts the small hours as the evening before", () => {
    expect(openState(bar, at("2026-12-30T01:59:00"), zone)).toEqual({ open: true, until: "02:00" });
    expect(openState(bar, at("2026-12-30T02:00:00"), zone)).toMatchObject({ open: false });
  });
  it("names the next opening, today or on a later day", () => {
    expect(openState(bar, at("2026-12-30T12:00:00"), zone)).toEqual({
      open: false,
      opensAt: "18:00",
      weekday: 3,
      today: true,
    });
    expect(openState(bar, at("2026-12-31T12:00:00"), zone)).toEqual({
      open: false,
      opensAt: "18:00",
      weekday: 6,
      today: false,
    });
  });
  it("has nothing to say without hours", () => {
    expect(openState({}, at("2026-12-30T12:00:00"), zone)).toBeNull();
  });
});

describe("hourRows", () => {
  it("joins neighbouring days with the same hours", () => {
    expect(hourRows({ 2: [night], 3: [night] })).toEqual([
      { from: 1, to: 1, text: null },
      { from: 2, to: 3, text: "18:00–02:00" },
      { from: 4, to: 7, text: null },
    ]);
  });
});
