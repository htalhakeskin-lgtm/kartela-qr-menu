import type { QuickLayout } from "@/platform/theme/contract";

/**
 * Sade's per-venue looks (D-39, K-62; the sample venues' looks D-41…D-54, K-64). A venue picks one
 * with `look` in its registry record; the root layout writes it to <html data-gorunum>. A look
 * changes tokens, type, corners and a few slots; it never adds a route or a dependency, so a new
 * Sade venue still needs no code.
 *
 * Colours live in look-colors.ts, apart from this file: the client imports this one, and no page
 * should download every look's palette. `pnpm sade:gorunum` writes them into sade.css.
 */
export type SadeLook = {
  type: "inter" | "plex";
  /** A heading face over the text face (public/fonts/sade). */
  display?: "fraunces" | "barlow" | "bricolage" | "playfair";
  layout: QuickLayout;
  /** Full / half portion side by side in the list rows, with a column caption over each list. */
  priceColumns: boolean;
  /** Opens the menu with the first story's cover (the phone's dominant picture, GK-01). */
  showcase: boolean;
};

const look = (display: SadeLook["display"], layout: QuickLayout): SadeLook => ({
  type: "inter",
  display,
  layout,
  priceColumns: false,
  showcase: true,
});

export const SADE_LOOKS = {
  /** Inter, white paper, one green accent (plan §11.8). */
  varsayilan: { type: "inter", layout: "liste", priceColumns: false, showcase: false },
  /** "Tezgâh camı", Kepçe: cream, navy, tomato; Plex; two price columns; tray motion. */
  tezgah: { type: "plex", layout: "liste", priceColumns: true, showcase: true },
  /** Merdane: flour paper, basil. */
  hamur: look("fraunces", "liste"),
  /** Hasat: linen, beetroot. */
  pancar: look("playfair", "liste"),
  /** Yosun: rice paper, seaweed; two-column tiles. */
  nori: look(undefined, "izgara"),
  /** Perde: programme paper, curtain red. */
  kadife: look("playfair", "liste"),
  /** Livar: harbour morning, navy. */
  liman: look("barlow", "liste"),
  /** Makam: glazed tile white, cobalt. */
  cini: look("fraunces", "liste"),
  /** Kıvılcım: ash, ember. */
  kor: look("barlow", "liste"),
  /** İmbik: parchment, copper; its dark set is the bar at night. */
  bakir: look("playfair", "liste"),
  /** Peksimet: crumb, crust. */
  kabuk: look("fraunces", "kart"),
  /** Sahanda: butter, olive. */
  zeytin: look("bricolage", "kart"),
  /** Duble: mustard paper, black ink; tiles. */
  hardal: look("barlow", "izgara"),
  /** Şezlong: sand, deep turquoise. */
  kumsal: look("bricolage", "kart"),
  /** Revak: hotel stationery, bronze. */
  avlu: look("playfair", "liste"),
  /** Kökten: pale leaf, forest; tiles. */
  filiz: look("bricolage", "izgara"),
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
