import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Makam Meyhanesi (D-46): mezeleri tepsiyle gelen meyhane. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "makam",
  name: "Makam Meyhanesi",
  kind: "meyhane",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["makam-kartela.vercel.app"],
  mode: "demo",
  look: "cini",
});
