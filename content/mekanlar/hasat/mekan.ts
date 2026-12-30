import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Hasat (D-42): mevsim lokantası, tadım menülü. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "hasat",
  name: "Hasat",
  kind: "restaurant",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["hasat-kartela.vercel.app"],
  mode: "demo",
  look: "pancar",
});
