import { defineThemeMeta } from "@/platform/theme/contract";

/** “Karanlık tezgâh” — a lit counter in a dark room; the paper order slip is the only bright thing. The same values are declared in yosun.css (conformance test). */
export default defineThemeMeta({
  id: "yosun",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#0e0f10",
      surface: "#17191a",
      surfaceMuted: "#232628",
      foreground: "#f4efe6",
      mutedForeground: "#aaa79f",
      border: "#33383a",
      primary: "#ff8f6b",
      primaryForeground: "#2a0c03",
      accent: "#ff8f6b",
      accentForeground: "#2a0c03",
      soldOut: "#aaa79f",
      focus: "#f4efe6",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
