import { defineVenue } from "../../../src/platform/tenant/registry-schema";

/**
 * Kepçe Esnaf Lokantası — `pnpm mekan:yeni` ile oluşturuldu. Kurgusal mekânda kip "demo" kalır (K-06);
 * canlıya alma ve ek alan adları panelden (Platform → Mekân yönetimi, D-19).
 */
export default defineVenue({
  slug: "kepce",
  name: "Kepçe Esnaf Lokantası",
  kind: "lokanta",
  theme: "sade",
  locales: ["tr", "en", "ar"],
  defaultLocale: "tr",
  domains: ["kepce-lokanta.vercel.app"],
  mode: "demo",
  home: true,
  // Sade'nin "Tezgâh camı" görünümü (D-39, K-62): krem, lacivert, domates; IBM Plex; iki fiyat sütunu.
  look: "tezgah",
});
