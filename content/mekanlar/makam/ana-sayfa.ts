import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/makam/home.tsx'te. */
export default defineHome({
  title: { tr: "Makam · Kuzguncuk'ta fasıl sofrası", en: "Makam · a fasıl table in Kuzguncuk" },
  description: {
    tr: "Kuzguncuk'ta fasıllı uzun sofra: haftanın makamları, meze tepsisi, uzun masa ve size ayrılan geceler.",
    en: "A long table with live fasıl in Kuzguncuk: the week's modes, the meze tray, the long table and private nights.",
  },
  photos: {
    hero: foto(
      "1770518950748-1043e0408166",
      4119,
      6179,
      "Yu Ko",
      "a-narrow-street-with-buildings-and-a-minaret-at-night-WUfRpr20dVo",
      "Gece ışıkları altında dar bir İstanbul sokağı|A narrow Istanbul street under night lights",
      [50, 60],
    ),
    ud: foto(
      "1633592498337-cbec7c3ebcd3",
      3452,
      3024,
      "Esmail Jlaly",
      "a-man-holding-a-wooden-instrument-in-his-hands-vUNzy_IZIGo",
      "Ud çalan müzisyenin elleri|The hands of a musician playing the oud",
      [50, 50],
    ),
    tel: foto(
      "1721167642989-1daad1ee8e72",
      2207,
      3923,
      "Salah Darwish",
      "a-close-up-of-a-musical-instrument-on-a-table-mRj3qh2Z0Rg",
      "Udun gövdesi ve titreşen telleri|The body of an oud and its vibrating strings",
      [50, 50],
    ),
    sofra: foto(
      "1773958731793-c4f80168e83c",
      6240,
      4160,
      "Cemrecan Yurtman",
      "a-person-eating-at-a-table-full-of-food-ALD6DZejge0",
      "Mezelerle dolu uzun sofra|A long table covered in meze",
      [50, 55],
    ),
    eller: foto(
      "1773958732105-00b838065785",
      4160,
      6240,
      "Cemrecan Yurtman",
      "hands-clasped-over-a-meal-before-eating-8RNqkZt4ws4",
      "Meze dolu sofranın başında açılmış eller|Open hands over a table of meze",
      [50, 55],
    ),
    pencere: foto(
      "1768981342927-df70dbe726b1",
      4160,
      6240,
      "Palina Kharlanovich",
      "old-building-with-illuminated-window-at-dusk-XSJ63k544f8",
      "Gece, ışığı yanan cumbalı bir pencere|A lit bay window at night",
      [50, 50],
    ),
    meze: foto(
      "1619941862585-cd4fa9a4c2cb",
      2268,
      4032,
      "Filipp Romanovski",
      "brown-and-white-dish-on-blue-ceramic-bowl-OwhL1lhzOOI",
      "Humus, köz biber ve otlu mezeler|Hummus, roast pepper and herb meze",
      [50, 50],
    ),
  },
});
