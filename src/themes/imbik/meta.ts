import { defineThemeMeta } from "@/platform/theme/contract";

/** “Lezzet haritası” — a flavour lab: lilac paper, aubergine ink, drinks plotted on two axes. The same values are declared in imbik.css (conformance test). */
export default defineThemeMeta({
  id: "imbik",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#ebe4f4",
      surface: "#f8f4fc",
      surfaceMuted: "#dbd0ea",
      foreground: "#241233",
      mutedForeground: "#594770",
      border: "#c2b2d8",
      primary: "#5a1f8a",
      primaryForeground: "#ffffff",
      accent: "#5a1f8a",
      accentForeground: "#ffffff",
      soldOut: "#594770",
      focus: "#241233",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
