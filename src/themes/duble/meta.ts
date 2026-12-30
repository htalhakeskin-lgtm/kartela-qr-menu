import { defineThemeMeta } from "@/platform/theme/contract";

/** “Sac sesi” — poster yellow and black, extra-wide type; the burger stacks as you choose. The same values are declared in duble.css (conformance test). */
export default defineThemeMeta({
  id: "duble",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#ffd400",
      surface: "#ffffff",
      surfaceMuted: "#ffe45c",
      foreground: "#0b0b0b",
      mutedForeground: "#3b3300",
      border: "#0b0b0b",
      primary: "#0b0b0b",
      primaryForeground: "#ffd400",
      accent: "#a3120b",
      accentForeground: "#ffffff",
      soldOut: "#3b3300",
      focus: "#0b0b0b",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
