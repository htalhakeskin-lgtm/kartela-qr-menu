import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";

import type { SadeLook } from "./looks";

/**
 * Sade's type pairings (plan §11.8, D-39). Every face is declared here so the build knows them;
 * none is preloaded, because one Sade root layout serves every Sade venue and a preload would
 * reach venues that never use the face (K-35). A browser fetches only the files the page's CSS
 * uses: Inter for the default look, Plex Sans (+ Plex Sans Arabic on Arabic pages) for "tezgah".
 * Only this theme's root layout imports this module (ADR-0003).
 */
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sade-sans",
  display: "swap",
  preload: false,
});

const plex = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-sade-plex",
  display: "swap",
  preload: false,
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-sade-plex-ar",
  display: "swap",
  preload: false,
});

/** The class list for <html>: the variables of the look's faces only. */
export function sadeFontClassName(type: SadeLook["type"]): string {
  return type === "plex" ? `${plex.variable} ${plexArabic.variable}` : inter.variable;
}
