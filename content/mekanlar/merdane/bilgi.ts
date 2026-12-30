import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Moda'da her sabah açılan taze makarna: kesimini, hamurunu ve sosunu siz seçersiniz.|Fresh pasta rolled every morning in Moda: you choose the shape, the dough and the sauce.",
  ),
  address: "Caferağa Mahallesi, Oklava Sokak No: 12, Kadıköy / İstanbul",
  ...hat,
  hours: saat("234567", "12:00", "22:00"),
  faq: sss(
    [
      "Glutensiz makarna var mı?|Do you have gluten-free pasta?",
      "Mısır hamurumuz var; aynı mutfakta buğday unu kullanıldığı için çölyak hastalarına önermiyoruz.|We have a corn dough, but wheat flour is used in the same kitchen, so we do not recommend it for coeliacs.",
    ],
    [
      "Eve taze makarna alabilir miyim?|Can I take fresh pasta home?",
      "Tezgâhtan tartıyla satıyoruz; iki gün buzdolabında durur.|Yes, sold by weight at the counter; it keeps two days in the fridge.",
    ],
  ),
  allergenStatement: m(
    "Mutfağımız buğday unu, yumurta ve sütle çalışır; her üründe iz bulunabilir.|Our kitchen works with wheat flour, eggs and milk; traces are possible in every dish.",
  ),
});
