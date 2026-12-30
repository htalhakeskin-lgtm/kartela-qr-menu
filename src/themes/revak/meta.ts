import { defineThemeMeta } from "@/platform/theme/contract";

/** “Kemer altı” — hotel stationery under an arcade whose sky follows the clock. The same values are declared in revak.css (conformance test). */
export default defineThemeMeta({
  id: "revak",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#f3eee4",
      surface: "#fbf8f2",
      surfaceMuted: "#e4dccc",
      foreground: "#16302a",
      mutedForeground: "#50625a",
      border: "#ccc2ae",
      primary: "#1d4a3e",
      primaryForeground: "#f9f5ec",
      accent: "#7a5a1c",
      accentForeground: "#ffffff",
      soldOut: "#50625a",
      focus: "#16302a",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
