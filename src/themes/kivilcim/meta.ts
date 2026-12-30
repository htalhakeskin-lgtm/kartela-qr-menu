import { defineThemeMeta } from "@/platform/theme/contract";

/** “Kor” — charcoal black, one ember; the menu lies on the grill as skewers. The same values are declared in kivilcim.css (conformance test). */
export default defineThemeMeta({
  id: "kivilcim",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#141110",
      surface: "#1f1a17",
      surfaceMuted: "#2d2622",
      foreground: "#f9ede2",
      mutedForeground: "#bdac9d",
      border: "#40362f",
      primary: "#ff7033",
      primaryForeground: "#240a00",
      accent: "#ff7033",
      accentForeground: "#240a00",
      soldOut: "#bdac9d",
      focus: "#f9ede2",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
