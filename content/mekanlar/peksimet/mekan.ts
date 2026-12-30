import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Peksimet Fırın (D-49): çıkış saatleri menüde duran mahalle fırını. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "peksimet",
  name: "Peksimet Fırın",
  kind: "bakery",
  theme: "peksimet",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["peksimet-kartela.vercel.app"],
  mode: "demo",
  home: true,
});
