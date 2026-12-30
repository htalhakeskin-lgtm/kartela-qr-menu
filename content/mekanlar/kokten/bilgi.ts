import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Alsancak'ta tamamı bitkisel mutfak: kâsenizi menüde kurun, alerjeni ve fiyatı seçerken görün.|A fully plant-based kitchen in Alsancak: build your bowl on the menu and see allergens and price as you choose.",
  ),
  address: "Alsancak Mahallesi, Filizli Sokak No: 14, Konak / İzmir",
  ...hat,
  hours: saat("123456", "10:00", "21:30"),
  faq: sss(
    [
      "Her şey vegan mı?|Is everything vegan?",
      "Evet; mutfağa et, süt, yumurta ve bal girmiyor.|Yes; no meat, milk, eggs or honey enter the kitchen.",
    ],
    [
      "Glutensiz seçenek var mı?|Are there gluten-free options?",
      'Çoğu ürün glutensiz; ekmek ve lavaş ayrı tezgâhta. Menüdeki süzgeçten "glutensiz" seçin.|Most dishes are; bread and flatbread have their own counter. Pick "gluten-free" in the menu filter.',
    ],
  ),
  allergenStatement: m(
    "Susam, soya, yer fıstığı, sert kabuklu yemiş ve gluten kullanıyoruz; süt ve yumurta kullanmıyoruz.|We use sesame, soy, peanuts, nuts and gluten; we do not use milk or eggs.",
  ),
});
