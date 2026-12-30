import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Rumeli Kavağı'nda iskele başı balıkçı: günün balığı tezgâhta, fiyatı kiloyla, mevsimi menüde.|A quayside fish restaurant in Rumeli Kavağı: the day's catch on the slab, priced by the kilo.",
  ),
  address: "Rumeli Kavağı Mahallesi, İskele Başı No: 2, Sarıyer / İstanbul",
  ...hat,
  hours: saat("1234567", "12:00", "23:00"),
  faq: sss(
    [
      "Kiloyla fiyat nasıl hesaplanıyor?|How does pricing by the kilo work?",
      "Balık temizlenmeden önce tartılır; tutarı pişirmeden önce söyleriz. Bir porsiyon genelde 400–500 gramdır.|Fish is weighed before cleaning and we tell you the total before cooking. A portion is usually 400–500 grams.",
    ],
    [
      "Balıklar deniz balığı mı?|Is the fish wild?",
      "Lüfer, kalkan, hamsi ve istavrit av; levrek ve çipura çiftliktir, tezgâhta yazar.|Bluefish, turbot, anchovy and horse mackerel are wild; sea bass and bream are farmed, as marked on the slab.",
    ],
  ),
  allergenStatement: m(
    "Balık, kabuklu ve yumuşakça aynı mutfakta hazırlanır; tavalarda gluten bulunur.|Fish, shellfish and molluscs are prepared in one kitchen; fried dishes contain gluten.",
  ),
});
