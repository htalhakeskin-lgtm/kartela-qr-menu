import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/peksimet/home.tsx'te. */
export default defineHome({
  title: { tr: "Peksimet · Cihangir fırını", en: "Peksimet · the Cihangir bakery" },
  description: {
    tr: "Cihangir'de mahalle fırını: ekmeklerin çıkış saatleri, on sekiz saatlik maya, yarının ekmeğini ayırtma ve toptan.",
    en: "A neighbourhood bakery in Cihangir: when the bread comes out, the eighteen-hour dough, reserving a loaf and wholesale.",
  },
  photos: {
    hero: foto(
      "1606265698533-c17fc6003934",
      6000,
      4000,
      "zero take",
      "brown-bread-on-brown-wooden-tray-ayk9eTUk8K4",
      "Taş fırının ağzından görünen köz ve ekmekler|Embers and bread through the mouth of a stone oven",
      [50, 50],
    ),
    usta: foto(
      "1560427183-4efd29c38997",
      6000,
      4000,
      "DDP",
      "man-wearing-white-polo-shirt-CceG6jpl19M",
      "Fırının ağzında ekmekleri kürekle süren fırıncı|A baker loading loaves into the oven with a peel",
      [50, 40],
    ),
    yogurma: foto(
      "1517686469429-8bdb88b9f907",
      5148,
      3432,
      "Nadya Spetnitskaya",
      "person-making-dough-beside-brown-wooden-rolling-pin-tOYiQxF9-Ys",
      "Unlu tezgâhta hamur yoğuran eller|Hands kneading dough on a floured counter",
      [50, 55],
    ),
    somun: foto(
      "1714735655425-3ba510c2f8f7",
      5770,
      3749,
      "Robert Stump",
      "a-loaf-of-bread-sitting-on-top-of-a-wooden-cutting-board-DNqwLdfo0b8",
      "Ortadan kesilmiş ekşi mayalı somun|A sourdough loaf cut in half",
      [50, 50],
    ),
    raf: foto(
      "1711672284661-bd70e38f31b2",
      6000,
      4000,
      "Elisha Terada",
      "a-bakery-filled-with-lots-of-baked-goods-IYjXGUpJH74",
      "Raflarında ekmek ve hamur işi dizili fırın|A bakery with shelves of bread and pastry",
      [50, 50],
    ),
    simit: foto(
      "1703630162269-2b77792e07a2",
      6240,
      4160,
      "Zeki Okur",
      "a-pile-of-pretzels-sitting-on-top-of-a-basket-8PV0DwdS4nU",
      "Sepette üst üste simitler|Simit rings piled in a basket",
      [50, 50],
    ),
    kruvasan: foto(
      "1623334044303-241021148842",
      6000,
      4000,
      "Conor Brown",
      "a-bunch-of-croissants-that-are-on-a-table-sqkXyyj4WdE",
      "Masada sıra sıra kruvasanlar|Rows of croissants on a table",
      [50, 50],
    ),
  },
});
