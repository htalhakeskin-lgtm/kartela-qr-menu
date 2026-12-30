import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Kaş'ta alkolsüz plaj barı: karekod şezlongda, siparişiniz havlunuzun yanında.|An alcohol-free beach bar in Kaş: the code is on your sunbed and the food comes to your towel.",
  ),
  address: "Çukurbağ Mahallesi, Küçük Koy No: 1, Kaş / Antalya",
  ...hat,
  hours: saat("1234567", "09:00", "20:00"),
  faq: sss(
    [
      "Şezlong ücretli mi?|Do sunbeds cost anything?",
      "Şezlong ve şemsiye ücretsiz; bir şey yemek zorunda değilsiniz.|Sunbeds and umbrellas are free; you do not have to order.",
    ],
    [
      "Telefonum ıslanırsa menüyü nasıl görürüm?|What if my phone is wet?",
      "Barda basılı liste var. Menü bir kez açıldıysa internet olmadan da çalışır.|There is a printed list at the bar. Once opened, the menu also works without internet.",
    ],
  ),
  allergenStatement: m(
    "Kızartma yağında gluten ve deniz ürünü izi olabilir; tarator ceviz içerir.|Fryer oil may carry traces of gluten and seafood; the tarator contains walnut.",
  ),
});
