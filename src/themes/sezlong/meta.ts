import { defineThemeMeta } from "@/platform/theme/contract";

/** “Kuş bakışı koy” — the cove from above, striped parasols; large targets for wet hands and sun. The same values are declared in sezlong.css (conformance test). */
export default defineThemeMeta({
  id: "sezlong",
  kind: "ozel",
  version: "1.0.0",
  supports: { rtl: false, layouts: { quick: ["liste"], explore: ["dergi"] } },
  tokens: {
    color: {
      background: "#fff6ea",
      surface: "#ffffff",
      surfaceMuted: "#ffe2cc",
      foreground: "#0f3148",
      mutedForeground: "#456071",
      border: "#f1c5a6",
      primary: "#c5381d",
      primaryForeground: "#ffffff",
      accent: "#c5381d",
      accentForeground: "#ffffff",
      soldOut: "#456071",
      focus: "#0f3148",
    },
  },
  motion: { enter: "none", sheet: "ease", priceTick: false },
});
