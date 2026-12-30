import type { QuickLayout } from "@/platform/theme/contract";

/**
 * Sade's per-venue looks (D-39, K-62). A venue picks one
 * with `look` in its registry record; the root layout writes it to <html data-gorunum>. A look
 * changes tokens, type, corners and a few slots; it never adds a route or a dependency, so a new
 * Sade venue still needs no code.
 *
 * Colours live in look-colors.ts, apart from this file: the client imports this one, and no page
 * should download every look's palette. `pnpm sade:gorunum` writes them into sade.css.
 */
export type SadeLook = {
  type: "inter" | "plex";
  layout: QuickLayout;
  /** Full / half portion side by side in the list rows, with a column caption over each list. */
  priceColumns: boolean;
  /** Opens the page with the counter: the first story's cover and the tray (K-66). */
  counter: boolean;
};

export const SADE_LOOKS = {
  /** Inter, white paper, one green accent (plan §11.8). */
  varsayilan: { type: "inter", layout: "liste", priceColumns: false, counter: false },
  /** "Tezgâh camı", Kepçe: cream, navy, tomato; Plex; two price columns; tray motion. */
  tezgah: { type: "plex", layout: "liste", priceColumns: true, counter: true },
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
