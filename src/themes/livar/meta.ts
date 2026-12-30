import { defineThemeMeta } from "@/platform/theme/contract";

/** “Balıkçı tentesi” — a striped awning, crushed ice, hand-written price tags and the scale. The same values are declared in livar.css (conformance test). */
export default defineThemeMeta({
  id: "livar",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#eff6f9",
      surface: "#ffffff",
      surfaceMuted: "#d8e7ee",
      foreground: "#06263d",
      mutedForeground: "#3d5769",
      border: "#aec7d4",
      primary: "#004f7c",
      primaryForeground: "#ffffff",
      accent: "#bb251b",
      accentForeground: "#ffffff",
      soldOut: "#3d5769",
      focus: "#06263d",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
