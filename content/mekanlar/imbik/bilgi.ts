import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Galata'da yirmi iki kişilik bar: kendi demlediği alkolsüz karışımlar ve gece yarısına kadar açık mutfak.|A twenty-two seat bar in Galata: house-infused alcohol-free mixes and a kitchen open until midnight.",
  ),
  address: "Bereketzade Mahallesi, Damla Sokak No: 5, Beyoğlu / İstanbul",
  ...hat,
  hours: saat("234567", "18:00", "02:00"),
  faq: sss(
    [
      "Yaş sınırı var mı?|Is there an age limit?",
      "Evet, 18 yaşından küçükleri alamıyoruz; girişte kimlik sorabiliriz.|Yes, guests must be 18 or over; we may ask for ID at the door.",
    ],
    [
      "Mutfak kaça kadar açık?|How late is the kitchen open?",
      "Gece yarısına kadar; zeytin ve badem kapanışa kadar.|Until midnight; olives and almonds until closing.",
    ],
  ),
  allergenStatement: m(
    "Bar tabaklarında gluten, süt, yumurta, sert kabuklu yemiş, hardal ve kabuklu deniz ürünü bulunur.|Bar plates contain gluten, milk, eggs, nuts, mustard and shellfish.",
  ),
});
