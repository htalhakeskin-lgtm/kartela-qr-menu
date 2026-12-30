import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Tarihî Yarımada'da on dokuz odalı bir otelin oda servisi: saate göre değişen menü, kapınıza tepsiyle.|Room service of a nineteen-room hotel in the old city: the menu follows the clock and comes on a tray.",
  ),
  address: "Binbirdirek Mahallesi, Revak Sokak No: 6, Fatih / İstanbul",
  ...hat,
  hours: saat("1234567", "00:00", "23:59"),
  faq: sss(
    [
      "Oda servisi için ek ücret var mı?|Is there an extra charge for room service?",
      "Yok; menüdeki fiyat ödediğiniz fiyattır.|No; the price on the menu is the price you pay.",
    ],
    [
      "Nasıl sipariş veririm?|How do I order?",
      "Seçtiklerinizi bu ekranda toplayın, telefondan 9'u tuşlayıp okuyun.|Collect your picks on this screen, then dial 9 and read them out.",
    ],
    [
      "Tepsiyi ne yapayım?|What do I do with the tray?",
      "Kapının önüne bırakın, sabah alırız.|Leave it outside the door; we collect it in the morning.",
    ],
  ),
  allergenStatement: m(
    "Tek mutfakta süt, yumurta, gluten, balık ve sert kabuklu yemiş kullanılır. Alerjinizi telefonda söyleyin.|One kitchen handles milk, eggs, gluten, fish and nuts. Please mention allergies on the phone.",
  ),
});
