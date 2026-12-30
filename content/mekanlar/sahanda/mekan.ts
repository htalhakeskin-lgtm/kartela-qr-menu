import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Sahanda (D-50): bütün gün kahvaltı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "sahanda",
  name: "Sahanda",
  kind: "breakfast",
  theme: "sahanda",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["sahanda-kartela.vercel.app"],
  mode: "demo",
  home: true,
});
