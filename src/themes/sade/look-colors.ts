import type { ThemeTokens } from "@/platform/theme/contract";

import type { SadeLookName } from "./looks";

/**
 * Colours and corners of Sade's looks (K-62, K-64). The source of the generated part of sade.css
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
const SOFT: LookColors["radius"] = ["4px", "8px", "12px", "16px"];
const ROUND: LookColors["radius"] = ["8px", "16px", "20px", "24px"];

// prettier-ignore
export const SADE_LOOK_COLORS: Record<Exclude<SadeLookName, "varsayilan">, LookColors> = {
  tezgah: {
    radius: SQUARE,
    light: { ...set(["#f6f1e7", "#ede6d8", "#e3dac8", "#1d2433", "#555b69", "#d9cfbc", "#b23a2b", "#ffffff"]), primary: "#1d2433", primaryForeground: "#f6f1e7" },
    dark: { ...set(["#151a26", "#1e2433", "#272e3f", "#efe8da", "#a7adbb", "#2f3748", "#ee8a78", "#2a0e09"]), primary: "#efe8da", primaryForeground: "#151a26" },
  },
  hamur: {
    radius: SOFT,
    light: set(["#fbf6ec", "#f3ebdb", "#e9dec8", "#2b2418", "#655b48", "#e2d6bf", "#3f6018", "#ffffff"]),
    dark: set(["#1c1912", "#26221a", "#312c21", "#f2ead9", "#b5ab96", "#3a3427", "#a9cc74", "#1a2608"]),
  },
  pancar: {
    radius: SQUARE,
    light: set(["#f5f3ed", "#ebe8df", "#dfdace", "#241a20", "#5f545a", "#d8d2c6", "#8a1c4f", "#ffffff"]),
    dark: set(["#1a1418", "#241c21", "#2f252b", "#f0e8ea", "#b3a6ad", "#3a2e35", "#ee8ab4", "#33081c"]),
  },
  nori: {
    radius: SQUARE,
    light: set(["#f2f3ee", "#e6e9e0", "#d9ddd1", "#14201b", "#4f5b54", "#cfd5c8", "#1d5646", "#ffffff"]),
    dark: set(["#0f1613", "#18211d", "#212c27", "#e6ece6", "#9daba3", "#2a3731", "#f0946b", "#32130a"]),
  },
  kadife: {
    radius: SQUARE,
    light: set(["#f8f1e9", "#eee4d8", "#e2d5c6", "#26110f", "#66504b", "#dccdbd", "#9c1622", "#ffffff"]),
    dark: set(["#190b0c", "#251213", "#321a1b", "#f6e8de", "#c0a59d", "#402324", "#f5897f", "#3a0708"]),
  },
  liman: {
    radius: SOFT,
    light: set(["#eef4f7", "#e0eaef", "#d1dee5", "#0e2233", "#475b6b", "#c7d6de", "#0b4f7d", "#ffffff"]),
    dark: set(["#0b1620", "#13212d", "#1c2d3b", "#e3edf3", "#99adbc", "#263a49", "#7fc4ee", "#06273c"]),
  },
  cini: {
    radius: SOFT,
    light: set(["#f7f8fa", "#e9edf4", "#dbe1ec", "#141b33", "#505a75", "#d0d7e5", "#1f3f9c", "#ffffff"]),
    dark: set(["#0f1426", "#181f36", "#222a45", "#e7ebf7", "#a2abc6", "#2b3453", "#9db4ff", "#0c1a4a"]),
  },
  kor: {
    radius: SQUARE,
    light: set(["#f3f0ec", "#e7e2dc", "#d9d2ca", "#1f1b18", "#5b534c", "#d0c8bf", "#a83a0c", "#ffffff"]),
    dark: set(["#161311", "#201c19", "#2c2622", "#f1e9e2", "#b0a59b", "#38302b", "#ff9358", "#371203"]),
  },
  bakir: {
    radius: SQUARE,
    light: set(["#f2ebdf", "#e7ddcd", "#d9cdb9", "#231c14", "#60543f", "#d0c2ab", "#8a4513", "#ffffff"]),
    dark: set(["#13110f", "#1d1a16", "#282420", "#efe6d8", "#ab9f8d", "#342e27", "#e6a067", "#2d1604"]),
  },
  kabuk: {
    radius: SOFT,
    light: set(["#fcf7ee", "#f5ebda", "#ebddc4", "#2e2013", "#6a5740", "#e5d5bb", "#8c4a14", "#ffffff"]),
    dark: set(["#1b140d", "#261d14", "#32271b", "#f5eadb", "#baa78e", "#3c2f21", "#ecab6c", "#301804"]),
  },
  zeytin: {
    radius: ROUND,
    light: set(["#fff9e6", "#f8efcf", "#eee2b8", "#2a2710", "#605a35", "#e8dcb2", "#5a5f0d", "#ffffff"]),
    dark: set(["#18170c", "#232112", "#2f2c1a", "#f4efd6", "#b3ad8a", "#393620", "#d3d765", "#222404"]),
  },
  hardal: {
    radius: SQUARE,
    light: set(["#ffd84a", "#ffe27a", "#f5c92c", "#17130a", "#4d4014", "#d9ae1b", "#a01c10", "#ffffff"]),
    dark: set(["#15130e", "#211e16", "#2e2a1e", "#fff3cf", "#bcb08b", "#3a3526", "#ffd84a", "#17130a"]),
  },
  kumsal: {
    radius: ROUND,
    light: set(["#fdf5e7", "#f7e9d0", "#eedbb9", "#12302f", "#4b615d", "#ead7b4", "#0a6166", "#ffffff"]),
    dark: set(["#0c1c1d", "#14292a", "#1d3637", "#f3eadb", "#a3b6b1", "#274243", "#70d6cf", "#05292b"]),
  },
  avlu: {
    radius: SQUARE,
    light: set(["#f7f5f1", "#ece8e1", "#dfd9cf", "#211f1b", "#5c564c", "#d6cfc3", "#73531c", "#ffffff"]),
    dark: set(["#171614", "#211f1c", "#2d2a26", "#efebe3", "#aea698", "#37332e", "#d9b878", "#2b1e06"]),
  },
  filiz: {
    radius: ROUND,
    light: set(["#f3f7ea", "#e6eed6", "#d7e2c1", "#16240f", "#4c5b41", "#cfdcb9", "#1f6130", "#ffffff"]),
    dark: set(["#0f170d", "#182215", "#222e1e", "#e8f1df", "#a0b094", "#2a3825", "#8ed68b", "#0a2a0e"]),
  },
};
