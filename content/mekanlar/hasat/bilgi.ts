import { defineVenueInfo } from "../../../src/platform/menu/content";
import { hat, m, saat, sss } from "../_yazim";

export default defineVenueInfo({
  description: m(
    "Urla'da mevsimle değişen kısa bir liste: tarladan gelen neyse tabakta o var.|A short menu in Urla that changes with the season: the plate follows the field.",
  ),
  address: "Yağcılar Mahallesi, Tarla Yolu No: 3, Urla / İzmir",
  ...hat,
  hours: saat("34567", "18:00", "23:30"),
  faq: sss(
    [
      "Tadım menüsünü tek kişi alabilir mi?|Can one person order the tasting menu?",
      "Mutfağın ritmi için masaca alınmasını rica ediyoruz.|We ask the whole table to take it, so the kitchen can keep its rhythm.",
    ],
    [
      "Vejetaryen tadım var mı?|Is there a vegetarian tasting?",
      "Var; siparişte söyleyin, deniz ve ocak durakları değişir.|Yes, tell us when ordering and we change the sea and hearth courses.",
    ],
  ),
  allergenStatement: m(
    "Mutfağımızda süt, sert kabuklu yemiş, kereviz, gluten ve balık kullanılır. Alerjinizi siparişten önce söyleyin.|Our kitchen uses milk, nuts, celery, gluten and fish. Please tell us about allergies before ordering.",
  ),
});
