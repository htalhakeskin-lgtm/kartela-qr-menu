import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Merdane Makarna (D-41): taze makarnacı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "merdane",
  name: "Merdane Makarna",
  kind: "pasta",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["merdane-kartela.vercel.app"],
  mode: "demo",
  look: "hamur",
});
