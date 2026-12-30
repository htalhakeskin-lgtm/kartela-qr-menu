import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/sade/home.tsx'te. */
export default defineHome({
  title: {
    tr: "Kepçe Esnaf Lokantası · Sirkeci",
    en: "Kepçe Lokanta · Sirkeci",
    ar: "لوقانطة كبتشه · سيركجي",
  },
  description: {
    tr: "Sirkeci'de 1968'den beri her sabah kaynayan tencereler: günün yemekleri, iş yeri öğle yemeği, saatler ve adres.",
    en: "Pots on the stove every morning in Sirkeci since 1968: dishes of the day, workplace lunches, hours and address.",
    ar: "قدور على النار كل صباح في سيركجي منذ 1968: أطباق اليوم وغداء الشركات والمواعيد والعنوان.",
  },
  photos: {
    hero: {
      ...foto(
        "1588416820614-f8d6ac6cea56",
        5184,
        3456,
        "Francisco Suarez",
        "stainless-steel-cooking-pots-on-stove-0EkWTSFXwCc",
        "Ocakta buharı tüten büyük çelik tencereler|Large steel pots steaming on the stove",
        [50, 50],
      ),
      alt: {
        tr: "Ocakta buharı tüten büyük çelik tencereler",
        en: "Large steel pots steaming on the stove",
        ar: "قدور فولاذية كبيرة يتصاعد منها البخار على الموقد",
      },
    },
    usta: {
      ...foto(
        "1768967637650-0662c670f6b6",
        4741,
        3161,
        "Tiange Xiang",
        "chef-working-in-a-bright-sunlit-kitchen-apbA9pu34DY",
        "Akşam güneşi vuran lokanta mutfağında çalışan aşçı|A cook at work in a restaurant kitchen in low sun",
        [50, 40],
      ),
      alt: {
        tr: "Akşam güneşi vuran lokanta mutfağında çalışan aşçı",
        en: "A cook at work in a restaurant kitchen in low sun",
        ar: "طباخ يعمل في مطبخ المطعم تحت شمس المساء",
      },
    },
    corba: {
      ...foto(
        "1781332152758-8cb1d61f2192",
        6000,
        4000,
        "Zayed Ahmed Zadu",
        "a-bowl-of-vibrant-orange-soup-garnished-with-fresh-herbs-VNYi27uNrxE",
        "Üstü yeşillikli bir kâse sıcak çorba|A bowl of hot soup topped with herbs",
        [50, 55],
      ),
      alt: {
        tr: "Üstü yeşillikli bir kâse sıcak çorba",
        en: "A bowl of hot soup topped with herbs",
        ar: "وعاء شوربة ساخنة مزينة بالأعشاب",
      },
    },
    guvec: {
      ...foto(
        "1764314108477-f026172e32a9",
        6040,
        2898,
        "Kalindu Waranga",
        "hearty-stew-with-chunks-of-meat-and-red-chili-peppers-a-p0M2ZTlj0",
        "Etli, biberli sulu yemek yakından|A meat and pepper stew up close",
        [50, 50],
      ),
      alt: {
        tr: "Etli, biberli sulu yemek yakından",
        en: "A meat and pepper stew up close",
        ar: "يخنة لحم وفلفل عن قرب",
      },
    },
    tencere: {
      ...foto(
        "1775229910950-0b7a99bf8674",
        3984,
        5976,
        "tommao wang",
        "hearty-stew-with-meat-and-vegetables-in-a-ceramic-pot-icRCFbPR0_0",
        "Toprak kapta etli sebze yemeği|Meat and vegetable stew in an earthenware pot",
        [50, 50],
      ),
      alt: {
        tr: "Toprak kapta etli sebze yemeği",
        en: "Meat and vegetable stew in an earthenware pot",
        ar: "يخنة لحم وخضار في قدر فخاري",
      },
    },
    kepceler: {
      ...foto(
        "1777499455310-80354aa1021f",
        5480,
        3653,
        "Margo Evardson",
        "various-kitchen-utensils-hanging-on-a-wooden-rack-uL4NrOp82sY",
        "Askıda bakır tencere, süzgeç, tava ve kepçeler|Copper pots, a colander, pans and ladles on a rail",
        [50, 50],
      ),
      alt: {
        tr: "Askıda bakır tencere, süzgeç, tava ve kepçeler",
        en: "Copper pots, a colander, pans and ladles on a rail",
        ar: "قدور نحاسية ومصفاة ومقالٍ ومغارف معلقة",
      },
    },
  },
});
