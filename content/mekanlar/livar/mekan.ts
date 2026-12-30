import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Livar Balık (D-45): balığı tartıyla satan balıkçı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "livar",
  name: "Livar Balık",
  kind: "fish",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["livar-kartela.vercel.app"],
  mode: "demo",
  look: "liman",
});
