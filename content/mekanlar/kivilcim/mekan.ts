import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Kıvılcım Ocakbaşı (D-47): kömür ocağının etrafında kebapçı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "kivilcim",
  name: "Kıvılcım Ocakbaşı",
  kind: "ocakbasi",
  theme: "kivilcim",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["kivilcim-kartela.vercel.app"],
  mode: "demo",
  home: true,
});
