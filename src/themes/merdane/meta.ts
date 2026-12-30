import { defineThemeMeta } from "@/platform/theme/contract";

/** “Makarna paketi” — one ink on flour paper, like the box on the shelf: tomato red for everything. The same values are declared in merdane.css (conformance test). */
export default defineThemeMeta({
  id: "merdane",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#fff6e6",
      surface: "#ffecc9",
      surfaceMuted: "#fbdfae",
      foreground: "#74120e",
      mutedForeground: "#8a3427",
      border: "#e8b89c",
      primary: "#c01f17",
      primaryForeground: "#ffffff",
      accent: "#c01f17",
      accentForeground: "#ffffff",
      soldOut: "#8a3427",
      focus: "#74120e",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
