import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/perde/home.tsx'te. */
export default defineHome({
  title: { tr: "Perde · üç perdelik akşam yemeği", en: "Perde · dinner in three acts" },
  description: {
    tr: "Asmalı Mescit'te eski bir sinemada üç perdelik akşam yemeği: program, salon, kulis ve biletli rezervasyon.",
    en: "Dinner in three acts in an old Asmalı Mescit cinema: the programme, the hall, backstage and your ticket.",
  },
  photos: {
    hero: foto(
      "1759851358346-23ae8c50d31c",
      6247,
      4500,
      "Peter Herrmann",
      "empty-vintage-theater-with-rows-of-seats-j7-T7aAliSg",
      "Sıra sıra koltuklarıyla boş, eski bir salon|An empty vintage theatre with rows of seats",
      [50, 50],
    ),
    tavan: foto(
      "1753548820312-f7a27474bf53",
      5402,
      3594,
      "Peter Herrmann",
      "a-grand-empty-room-with-a-striking-red-ceiling-FBlQN_UHQzc",
      "Kırmızı kubbeli, eski bir fuaye|An old foyer under a red ceiling",
      [50, 40],
    ),
    koltuk: foto(
      "1489599849927-2ee91cede3ba",
      6000,
      4000,
      "Felix Mooneeram",
      "red-cinema-chair-evlkOfkQ5rE",
      "Karanlık salonda kırmızı koltuklar ve ışıklı basamaklar|Red seats and lit steps in a dark cinema",
      [50, 60],
    ),
    kadife: foto(
      "1705944601101-fdb49dbf884c",
      5089,
      7629,
      "Rick Barrett",
      "a-red-curtain-with-a-black-background-AwsdyjRm-kw",
      "Karanlıkta kırmızı kadife perde|A red velvet curtain in the dark",
      [50, 50],
    ),
    birinci: foto(
      "1593854989775-ae5e4d9e49e9",
      2800,
      3823,
      "Trình Minh Thư",
      "cooked-food-on-black-round-plate-a6kYPun9_ao",
      "Siyah yuvarlak tabakta özenle dizilmiş yemek|A carefully arranged dish on a round black plate",
      [50, 55],
    ),
    usta: foto(
      "1775513153018-0c7ac7899751",
      2784,
      4176,
      "Alfonso Betancourt",
      "chef-carefully-plating-a-gourmet-dish-with-tweezers-q4nWGwVM2Vk",
      "Cımbızla tabak hazırlayan aşçı|A chef plating a dish with tweezers",
      [50, 55],
    ),
    masa: foto(
      "1766832255363-c9f060ade8b0",
      3508,
      4589,
      "Tanja Tepavac",
      "elegant-dining-tables-set-in-a-cozy-restaurant-interior-jSH-7IjJVsQ",
      "Loş salonda kurulmuş masalar|Tables set in a dim dining room",
      [50, 60],
    ),
  },
});
