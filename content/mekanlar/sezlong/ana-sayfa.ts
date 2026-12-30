import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/sezlong/home.tsx'te. */
export default defineHome({
  title: { tr: "Şezlong · Kaş'ta koy barı", en: "Şezlong · a bay bar in Kaş" },
  description: {
    tr: "Kaş'ta on dört şezlonglu koy: ücretsiz şezlong ayırtma, günün akışı, deniz suyu sıcaklığı ve ulaşım.",
    en: "A bay in Kaş with fourteen free sunbeds: hold one, see the day's rhythm, the sea temperature and how to get here.",
  },
  photos: {
    hero: foto(
      "1672950301630-b9f735d8350a",
      4000,
      2667,
      "Aleksandr Kuzmenko",
      "people-are-swimming-in-the-clear-blue-water-of-a-beach-DR1POLijseA",
      "Turkuaz sular ve beyaz kum, yukarıdan|Turquoise water and white sand from above",
      [50, 55],
    ),
    kus: foto(
      "1728603980975-339840841e0d",
      2048,
      3072,
      "Meriç Dağlı",
      "a-birds-eye-view-of-a-resort-on-the-water-oSy2vA18vHo",
      "Kuş bakışı kayalık koy, şezlonglar ve derin mavi|A rocky cove, sunbeds and deep blue from the air",
      [50, 50],
    ),
    aksam: foto(
      "1728603980950-ab5ec764aa1d",
      3072,
      2048,
      "Meriç Dağlı",
      "the-sun-is-setting-over-a-small-town-XrDgvEf9Jh0",
      "Koyun üstünde gün batımı|Sunset over the bay",
      [50, 50],
    ),
    koy: foto(
      "1728603980969-d08fa728cd05",
      3072,
      2304,
      "Meriç Dağlı",
      "a-view-of-a-beach-with-a-boat-in-the-water-0q-g4AvwRNI",
      "Çamlı burnun önünde duran tekne|A boat off a pine-covered headland",
      [50, 50],
    ),
    semsiye: foto(
      "1777989110457-fe43f8d00994",
      4284,
      5712,
      "Natalie Brennan",
      "red-and-white-striped-umbrella-against-a-clear-blue-sky-WQO8EerceKw",
      "Mavi gökte kırmızı beyaz çizgili şemsiye|A red and white striped umbrella against a blue sky",
      [50, 45],
    ),
    tekne: foto(
      "1726409097843-b01db7ff81c2",
      4800,
      3200,
      "Philipp Andreychev",
      "a-boat-with-a-canopy-on-the-side-of-it-clzz-Q_C7B8",
      "İskelede rüzgârla şişen beyaz tenteler|White awnings filling with wind on the pier",
      [50, 55],
    ),
    limon: foto(
      "1717439062391-1c2932e1c051",
      5070,
      7601,
      "Natalie Kinnear",
      "lemon-slices-in-carbonated-liquid-BkuUOofPGkE",
      "Köpüklü içecekte limon dilimleri|Lemon slices in a sparkling drink",
      [50, 50],
    ),
  },
});
