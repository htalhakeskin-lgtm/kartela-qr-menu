import { defineThemeMeta } from "@/platform/theme/contract";

/** “Program dergisi” — a dark hall, one spotlight, dishes billed like a cast. The same values are declared in perde.css (conformance test). */
export default defineThemeMeta({
  id: "perde",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#12090b",
      surface: "#1e0f12",
      surfaceMuted: "#2e161b",
      foreground: "#fbeedd",
      mutedForeground: "#cbae9f",
      border: "#4b2a30",
      primary: "#f2c14e",
      primaryForeground: "#241703",
      accent: "#f2c14e",
      accentForeground: "#241703",
      soldOut: "#cbae9f",
      focus: "#fbeedd",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
