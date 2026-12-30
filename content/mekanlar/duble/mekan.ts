import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Duble Burger (D-51): burger kurucu. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "duble",
  name: "Duble Burger",
  kind: "burger",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["duble-kartela.vercel.app"],
  mode: "demo",
  look: "hardal",
});
