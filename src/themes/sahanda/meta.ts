import { defineThemeMeta } from "@/platform/theme/contract";

/** “Kareli örtü” — a blue gingham table seen from above; every dish is a round plate. The same values are declared in sahanda.css (conformance test). */
export default defineThemeMeta({
  id: "sahanda",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#fffdf6",
      surface: "#e9f2fb",
      surfaceMuted: "#d2e4f5",
      foreground: "#16324e",
      mutedForeground: "#45607a",
      border: "#b7d0e7",
      primary: "#1f5c9a",
      primaryForeground: "#ffffff",
      accent: "#1f5c9a",
      accentForeground: "#ffffff",
      soldOut: "#45607a",
      focus: "#16324e",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
