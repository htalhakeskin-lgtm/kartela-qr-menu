import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Kuzguncuk'ta fasıl eşliğinde uzun sofra: her gün yapılan on iki meze, ızgara ve sohbet.|A long table with live fasıl music in Kuzguncuk: a dozen meze made daily, the grill and good talk.",
  ),
  address: "Kuzguncuk Mahallesi, Udi Sokak No: 9, Üsküdar / İstanbul",
  ...hat,
  hours: saat("23456", "17:00", "00:00"),
  faq: sss(
    [
      "Fasıl hangi günler?|Which nights have live music?",
      "Perşembe, cuma ve cumartesi 20:30'da başlar; ayrıca ücret alınmaz.|Thursday, Friday and Saturday from 20:30; there is no extra charge.",
    ],
    [
      "Mezeleri görebilir miyim?|Can I see the meze first?",
      "Tepsi masaya gelir; oradan seçersiniz.|The tray comes to your table and you choose from it.",
    ],
  ),
  allergenStatement: m(
    "Mezelerde süt, susam, ceviz, hardal, balık ve gluten bulunur; alerjenler her ürünün içinde yazar.|Our meze contain milk, sesame, walnut, mustard, fish and gluten; see each dish.",
  ),
});
