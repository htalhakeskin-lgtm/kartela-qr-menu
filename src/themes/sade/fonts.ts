import type { SadeLook } from "./looks";

/**
 * Sade's type pairings (plan §11.8, D-39, K-62). One Sade root layout serves every Sade venue, so
 * next/font cannot preload per venue: its preload follows the module, and every venue would fetch
 * every look's faces (K-35), or none and paint late (Lighthouse: FCP 0.93 s → 1.68 s without the
 * preload). The faces are self-hosted Turkish subsets in public/fonts/sade (README there), declared
 * in sade.css, and the root layout writes a preload link for only the files of the venue's look
 * and language. (react-dom's preload() from the static layout reached only the RSC payload, not
 * the prerendered HTML head.)
 */
const FONT_DIR = "/fonts/sade";

const FILES: Record<SadeLook["type"], { latin: string[]; arabic: string[] }> = {
  inter: { latin: ["inter-tr.woff2"], arabic: [] },
  plex: {
    latin: ["plex-sans-tr.woff2"],
    arabic: ["plex-sans-arabic-regular.woff2", "plex-sans-arabic-semibold.woff2"],
  },
};

const DISPLAY: Record<NonNullable<SadeLook["display"]>, string> = {
  fraunces: "fraunces-tr.woff2",
  barlow: "barlow-condensed-tr.woff2",
  bricolage: "bricolage-tr.woff2",
  playfair: "playfair-tr.woff2",
};

/** The look's files for a page: the Arabic faces only on Arabic pages. */
export function sadeFontFiles(look: SadeLook, locale: string): string[] {
  const files = FILES[look.type];
  return [
    ...files.latin,
    ...(look.display ? [DISPLAY[look.display]] : []),
    ...(locale === "ar" ? files.arabic : []),
  ].map((file) => `${FONT_DIR}/${file}`);
}
