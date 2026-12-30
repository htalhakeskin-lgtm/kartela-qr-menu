import { defineThemeMeta } from "@/platform/theme/contract";

/** “Yapraktan köke” — the page grows downwards: leaf green at the top, soil at the end. The same values are declared in kokten.css (conformance test). */
export default defineThemeMeta({
  id: "kokten",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#d6ef62",
      surface: "#f3fbcf",
      surfaceMuted: "#c2de42",
      foreground: "#1c2a0a",
      mutedForeground: "#3d4d14",
      border: "#a0be2e",
      primary: "#1c2a0a",
      primaryForeground: "#d6ef62",
      accent: "#234d0f",
      accentForeground: "#ffffff",
      soldOut: "#3d4d14",
      focus: "#1c2a0a",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
