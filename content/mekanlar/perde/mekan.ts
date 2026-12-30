import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Perde (D-44): menüsü üç perdeden oluşan sahne restoranı. Kurgusal mekân; kip "demo" (K-06). */
export default defineVenue({
  slug: "perde",
  name: "Perde",
  kind: "concept",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["perde-kartela.vercel.app"],
  mode: "demo",
  look: "kadife",
});
