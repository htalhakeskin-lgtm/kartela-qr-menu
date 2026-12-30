import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Adana'da kömür ocağının etrafına dizilmiş on sekiz sandalye: zırh kıyması, meşe kömürü, taş fırın.|Eighteen chairs around a charcoal hearth in Adana: hand-chopped mince, oak charcoal, a stone oven.",
  ),
  address: "Kayalıbağ Mahallesi, Ocak Sokak No: 18, Seyhan / Adana",
  ...hat,
  hours: saat("1234567", "11:30", "23:30"),
  faq: sss(
    [
      "Ocak başında oturabilir miyim?|Can I sit at the hearth?",
      "On sekiz sandalyemiz var, gelene göre veriyoruz. Duman giysiye siner, bilginiz olsun.|There are eighteen seats, first come first served. Mind that smoke stays in clothes.",
    ],
    [
      "Adana ile Urfa'nın farkı ne?|What is the difference between Adana and Urfa?",
      "Kıyma aynı; Adana pul biberli ve acı, Urfa isotlu ve acısız.|The mince is the same; Adana has chilli flakes and heat, Urfa has isot and no heat.",
    ],
  ),
  allergenStatement: m(
    "Lavaş ve bulgurda gluten, tatlıda süt ve antep fıstığı, salatada ceviz bulunur.|Flatbread and bulgur contain gluten; the dessert contains milk and pistachio, the salad walnut.",
  ),
});
