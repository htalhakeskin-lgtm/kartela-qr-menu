import { defineThemeMeta } from "@/platform/theme/contract";

/** “Meze tepsisi” — the painted wall of an old meyhane, a copper tray and a fasıl programme. The same values are declared in makam.css (conformance test). */
export default defineThemeMeta({
  id: "makam",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#0d393c",
      surface: "#12474a",
      surfaceMuted: "#1b585a",
      foreground: "#fcf1da",
      mutedForeground: "#c5d3c3",
      border: "#30696a",
      primary: "#f5ab56",
      primaryForeground: "#2b1603",
      accent: "#f5ab56",
      accentForeground: "#2b1603",
      soldOut: "#c5d3c3",
      focus: "#fcf1da",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
