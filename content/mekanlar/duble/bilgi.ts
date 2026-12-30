import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Beşiktaş çarşısında ince köfte, sıcak sac, on iki tabure: burgerinizi menüden kurun, fiyatı görün.|Thin patties, a hot griddle and twelve stools in Beşiktaş market: build your burger on the menu and see the price.",
  ),
  address: "Sinanpaşa Mahallesi, Sac Sokak No: 22, Beşiktaş / İstanbul",
  ...hat,
  hours: saat("1234567", "11:30", "01:00"),
  faq: sss(
    [
      "Köfteler kaç gram?|How heavy are the patties?",
      "Biri 90 gram; duble 180, üçlü 270 gram çiğ ettir.|90 grams each; a double is 180 and a triple 270 grams of raw meat.",
    ],
    [
      "Vegan burger aynı sacda mı pişiyor?|Is the vegan burger cooked on the same griddle?",
      "Hayır, ayrı tavada pişiyor. Ekmek tezgâhı ortaktır.|No, it has its own pan. The bun station is shared.",
    ],
  ),
  allergenStatement: m(
    "Ekmeğimizde gluten ve susam, sosumuzda yumurta ve hardal, peynirde süt bulunur.|Our buns contain gluten and sesame, the sauce eggs and mustard, the cheese milk.",
  ),
});
