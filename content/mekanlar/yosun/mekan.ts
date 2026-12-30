import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Yosun Sushi (D-43): on iki tabureli sushi tezgâhı. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "yosun",
  name: "Yosun Sushi",
  kind: "sushi",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["yosun-kartela.vercel.app"],
  mode: "demo",
  look: "nori",
});
