import { defineThemeMeta } from "@/platform/theme/contract";

/** “Çıkış tahtası” — kraft paper, a stamp face and the oven's departure board. The same values are declared in peksimet.css (conformance test). */
export default defineThemeMeta({
  id: "peksimet",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#d9ba8f",
      surface: "#f7ecd9",
      surfaceMuted: "#caa97a",
      foreground: "#23150a",
      mutedForeground: "#4b3218",
      border: "#a78659",
      primary: "#23150a",
      primaryForeground: "#f7ecd9",
      accent: "#7c1a0e",
      accentForeground: "#ffffff",
      soldOut: "#4b3218",
      focus: "#23150a",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
