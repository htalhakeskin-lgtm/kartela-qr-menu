import type { ThemeTokens } from "@/platform/theme/contract";

import type { SadeLookName } from "./looks";

/**
 * Colours and corners of Sade's looks (K-62). The source of the generated part of sade.css
 * (`pnpm sade:gorunum`); the conformance test compares the two and the contrast test checks every
 * set. Each look has one accent; the dark set is drawn for itself, not inverted.
 */
type Colors = ThemeTokens["color"];
export type LookColors = { light: Colors; dark: Colors; radius: [string, string, string, string] };

/** background, surface, surface-muted, ink, muted ink, border, accent, text on the accent. */
type Eight = [string, string, string, string, string, string, string, string];

const set = ([
  background,
  surface,
  surfaceMuted,
  ink,
  muted,
  border,
  accent,
  on,
]: Eight): Colors => ({
  background,
  surface,
  surfaceMuted,
  foreground: ink,
  mutedForeground: muted,
  border,
  primary: accent,
  primaryForeground: on,
  accent,
  accentForeground: on,
  soldOut: muted,
  focus: ink,
});

const SQUARE: LookColors["radius"] = ["0", "2px", "2px", "3px"];

// prettier-ignore
export const SADE_LOOK_COLORS: Record<Exclude<SadeLookName, "varsayilan">, LookColors> = {
  tezgah: {
    radius: SQUARE,
    light: { ...set(["#f6f1e7", "#ede6d8", "#e3dac8", "#1d2433", "#555b69", "#d9cfbc", "#b23a2b", "#ffffff"]), primary: "#1d2433", primaryForeground: "#f6f1e7" },
    dark: { ...set(["#151a26", "#1e2433", "#272e3f", "#efe8da", "#a7adbb", "#2f3748", "#ee8a78", "#2a0e09"]), primary: "#efe8da", primaryForeground: "#151a26" },
  },
};
