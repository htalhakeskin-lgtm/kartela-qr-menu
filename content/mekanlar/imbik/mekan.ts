import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** İmbik (D-48): alkolsüz karışımları öne alan kokteyl barı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "imbik",
  name: "İmbik",
  kind: "cocktail_bar",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["imbik-kartela.vercel.app"],
  mode: "demo",
  look: "bakir",
});
