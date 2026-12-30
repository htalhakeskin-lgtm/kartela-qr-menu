import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Cihangir'de mahalle fırını: ekşi mayalı ekmek günde iki kez, simit üç kez çıkar; saatleri menüde.|A neighbourhood bakery in Cihangir: sourdough twice a day, simit three times; the hours are on the menu.",
  ),
  address: "Cihangir Mahallesi, Hamur Sokak No: 16, Beyoğlu / İstanbul",
  ...hat,
  hours: saat("1234567", "06:30", "20:00"),
  faq: sss(
    [
      "Ekmek ayırtabilir miyim?|Can I reserve a loaf?",
      "WhatsApp'tan yazın, çıkış saatinden bir saat sonrasına kadar tutarız.|Write to us on WhatsApp; we hold it for an hour after it comes out.",
    ],
    [
      "Dilimliyor musunuz?|Do you slice the bread?",
      "Soğuduktan sonra evet; sıcak ekmek dilimlenince hamurlaşır.|Once it has cooled, yes; hot bread turns gummy when sliced.",
    ],
  ),
  allergenStatement: m(
    "Fırınımızda her ürün buğday unu, süt, yumurta, susam ve sert kabuklu yemişle aynı tezgâhta hazırlanır.|Everything is made on the same counter as wheat flour, milk, eggs, sesame and nuts.",
  ),
});
