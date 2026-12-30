import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Eski bir sinemada üç perdelik akşam yemeği: menü bir oyun gibi ilerler, kulis şifreyle açılır.|Dinner in three acts inside an old cinema: the menu runs like a play, and backstage opens with a password.",
  ),
  address: "Asmalı Mescit Mahallesi, Fuaye Sokak No: 21, Beyoğlu / İstanbul",
  ...hat,
  hours: saat("34567", "19:00", "00:30"),
  faq: sss(
    [
      "Kulis şifresini nereden bulurum?|Where do I find the backstage password?",
      "Masadaki broşürün son sayfasında. Demo sitede şifre ekranında da yazar.|On the last page of the leaflet at your table. On this demo it is also shown on the password page.",
    ],
    [
      "Yemek ne kadar sürer?|How long does dinner take?",
      "Üç perde yaklaşık iki saat; acele edenlere tek perde de servis ederiz.|About two hours for three acts; we also serve a single act if you are in a hurry.",
    ],
  ),
  allergenStatement: m(
    "Yemek adları oyundan gelir; alerjenler her ürünün içinde açıkça yazar. Süt, gluten, soya, kereviz ve hardal kullanılır.|Dish names come from the play; allergens are listed plainly in each one. We use milk, gluten, soy, celery and mustard.",
  ),
});
