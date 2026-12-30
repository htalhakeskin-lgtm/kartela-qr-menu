import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Şezlong (D-52): karekodu şezlongda duran alkolsüz plaj barı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "sezlong",
  name: "Şezlong",
  kind: "beach_bar",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["sezlong-kartela.vercel.app"],
  mode: "demo",
  look: "kumsal",
});
