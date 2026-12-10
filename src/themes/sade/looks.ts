import type { QuickLayout, ThemeTokens } from "@/platform/theme/contract";

/**
 * Sade's per-venue looks (D-39, K-62). A venue picks one with `look` in its registry record; the
 * root layout writes it to <html data-gorunum> and sade.css carries the same colours (the
 * conformance test compares them). A look changes tokens, type, corners and a few slots; it never
 * adds a route or a dependency, so a new Sade venue still needs no code.
 *
 * - varsayilan: Inter, white paper, one green accent (plan §11.8).
 * - tezgah ("Tezgâh camı", Kepçe): cream paper, navy ink, one tomato accent; IBM Plex Sans with
 *   Plex Sans Arabic, square corners, tight rows, full and half portion in two price columns and
 *   the menu of the day sliding in sideways like a tray.
 */
export type SadeLook = {
  type: "inter" | "plex";
  layout: QuickLayout;
  /** Full / half portion side by side in the list rows, with a column caption over each list. */
  priceColumns: boolean;
  colors?: { light: ThemeTokens["color"]; dark: ThemeTokens["color"] };
};

export const SADE_LOOKS = {
  varsayilan: { type: "inter", layout: "liste", priceColumns: false },
  tezgah: {
    type: "plex",
    layout: "liste",
    priceColumns: true,
    colors: {
      // Contrast on #f6f1e7: ink 13.8:1, muted 6.0:1, tomato 5.3:1; white on tomato 5.9:1.
      light: {
        background: "#f6f1e7",
        surface: "#ede6d8",
        surfaceMuted: "#e3dac8",
        foreground: "#1d2433",
        mutedForeground: "#555b69",
        border: "#d9cfbc",
        primary: "#1d2433",
        primaryForeground: "#f6f1e7",
        accent: "#b23a2b",
        accentForeground: "#ffffff",
        soldOut: "#555b69",
        focus: "#1d2433",
      },
      // Contrast on #151a26: ink 14.3:1, muted 7.7:1, tomato 7.1:1; button text 7.3:1.
      dark: {
        background: "#151a26",
        surface: "#1e2433",
        surfaceMuted: "#272e3f",
        foreground: "#efe8da",
        mutedForeground: "#a7adbb",
        border: "#2f3748",
        primary: "#efe8da",
        primaryForeground: "#151a26",
        accent: "#ee8a78",
        accentForeground: "#2a0e09",
        soldOut: "#a7adbb",
        focus: "#efe8da",
      },
    },
  },
} as const satisfies Record<string, SadeLook>;

export type SadeLookName = keyof typeof SADE_LOOKS;

/** The look of a venue; an unknown name stops the build (the registry carries it unchecked). */
export function sadeLookName(look: string | undefined): SadeLookName {
  if (look === undefined) return "varsayilan";
  if (look in SADE_LOOKS) return look as SadeLookName;
  throw new Error(`Sade'de "${look}" adlı görünüm yok (${Object.keys(SADE_LOOKS).join(", ")})`);
}

export function sadeLook(look: string | undefined): SadeLook {
  return SADE_LOOKS[sadeLookName(look)];
}
