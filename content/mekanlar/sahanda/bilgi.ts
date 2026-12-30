import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Ayvalık'ta öğleden sonraya sarkan kahvaltı: bakır sahanda yumurta, serpme sofra, ocaktan inmeyen çay.|Breakfast that runs into the afternoon in Ayvalık: eggs in copper pans, a full spread and tea always on the stove.",
  ),
  address: "Sakarya Mahallesi, Zeytinli Sokak No: 11, Ayvalık / Balıkesir",
  ...hat,
  hours: saat("234567", "08:00", "17:00"),
  faq: sss(
    [
      "Serpme kahvaltıyı tek kişi alabilir miyim?|Can I have the full spread alone?",
      "En az iki kişi için hazırlıyoruz. Tek başınıza bir sahan ve peynir tabağı aynı işi görür.|We prepare it for two or more. On your own, one pan and a cheese plate do the same job.",
    ],
    [
      "Menemen soğanlı mı?|Is there onion in the menemen?",
      "Soğansız. Soğanlısını isteyene ayrıca yapıyoruz, tartışmaya girmiyoruz.|No. We make one with onion on request and stay out of the debate.",
    ],
  ),
  allergenStatement: m(
    "Hemen her üründe yumurta ya da süt bulunur; hamur işlerinde gluten, simit ve tahinde susam vardır.|Almost everything contains eggs or milk; doughs contain gluten, simit and tahini contain sesame.",
  ),
});
