import { defineThemeMeta } from "@/platform/theme/contract";

/** “Tarla almanağı” — a farmer's almanac: newsprint, field green, clay; the month leads the page. The same values are declared in hasat.css (conformance test). */
export default defineThemeMeta({
  id: "hasat",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#e8e2d1",
      surface: "#f4f0e4",
      surfaceMuted: "#d8d0b9",
      foreground: "#1f2917",
      mutedForeground: "#4a5137",
      border: "#b7af94",
      primary: "#2f4a1e",
      primaryForeground: "#f4f0e4",
      accent: "#873510",
      accentForeground: "#ffffff",
      soldOut: "#4a5137",
      focus: "#1f2917",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
