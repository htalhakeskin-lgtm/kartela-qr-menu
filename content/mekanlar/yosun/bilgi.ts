import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Karaköy'de on iki tabureli sushi tezgâhı: balık sabah seçilir, nigiri önünüzde sıkılır.|A twelve-seat sushi counter in Karaköy: fish chosen in the morning, nigiri pressed in front of you.",
  ),
  address: "Kemankeş Mahallesi, Yosun Çıkmazı No: 4, Beyoğlu / İstanbul",
  ...hat,
  hours: saat("23456", "12:30", "22:30"),
  faq: sss(
    [
      "Çiğ balık yemiyorum, ne önerirsiniz?|I do not eat raw fish, what do you suggest?",
      "Karides nigiri, tamago, karides tempura rulo ve salatalık maki pişmiş ya da sebzelidir.|Prawn nigiri, tamago, prawn tempura roll and cucumber maki are cooked or vegetable.",
    ],
    [
      "Hamileler için uygun mu?|Is it suitable during pregnancy?",
      'Çiğ balıklı ürünleri önermiyoruz; ürün açıklamasında "çiğ" yazar.|We do not recommend the raw fish items; they are marked "raw" in the description.',
    ],
  ),
  allergenStatement: m(
    "Tezgâhta balık, kabuklu deniz ürünü, soya, susam ve gluten bir arada kullanılır; çapraz bulaşma olabilir.|Fish, shellfish, soy, sesame and gluten share one counter; cross-contact is possible.",
  ),
});
