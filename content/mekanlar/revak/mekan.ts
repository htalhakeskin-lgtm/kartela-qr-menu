import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/** Revak Otel (D-53): otel oda servisi, saate göre menü. Kurgusal mekân; kip "demo" kalır (K-06). */
export default defineVenue({
  slug: "revak",
  name: "Revak Otel",
  kind: "room_service",
  theme: "sade",
  locales: ["tr", "en"],
  defaultLocale: "tr",
  domains: ["revak-kartela.vercel.app"],
  mode: "demo",
  look: "avlu",
});
