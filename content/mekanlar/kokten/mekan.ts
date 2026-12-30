import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Kökten (D-54): tamamı bitkisel mutfak. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "kokten",
  name: "Kökten",
  kind: "plant_based",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["kokten-kartela.vercel.app"],
  mode: "demo",
  look: "filiz",
});
