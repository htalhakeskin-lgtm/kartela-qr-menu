import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/imbik/home.tsx'te. */
export default defineHome({
  title: { tr: "İmbik · Galata'da damıtılmış akşam", en: "İmbik · distilled evenings in Galata" },
  description: {
    tr: "Galata'da yirmi iki kişilik laboratuvar bar: damıtma düzeneği, içerik tablosu, alkolsüz karışımlar ve atölye.",
    en: "A twenty-two seat laboratory bar in Galata: the still, a table of ingredients, alcohol-free mixes and workshops.",
  },
  photos: {
    mavi: foto(
      "1654074518423-750767f571a9",
      5264,
      3509,
      "Anil Sharma",
      "a-tall-glass-filled-with-blue-liquid-and-garnished-with-orange-slices-VjBCPf-iLOo",
      "Portakal dilimli mavi içecek, uzun bardakta|A tall blue drink with orange slices",
      [50, 50],
    ),
    masa: foto(
      "1654074517750-f854f7c27d62",
      5623,
      3749,
      "Anil Sharma",
      "a-table-topped-with-lots-of-different-types-of-drinks-fE3uYk0Ri1U",
      "Masada renk renk içecekler|A table of drinks in many colours",
      [50, 50],
    ),
    uzun: foto(
      "1782849205997-335c93fdc6c8",
      3286,
      4929,
      "Anastase Maragos",
      "tall-cocktails-with-lime-mint-blueberries-and-thyme-_13jaC45h5g",
      "Naneli, limonlu ve yaban mersinli uzun bardaklar|Tall glasses with lime, mint and blueberries",
      [50, 55],
    ),
    cesit: foto(
      "1782849206170-dba15f39acb7",
      3345,
      5017,
      "Anastase Maragos",
      "variety-of-refreshing-cocktails-with-fruit-garnishes-bbowvtyIGZ0",
      "Meyveyle süslenmiş ferah içecekler|Refreshing drinks garnished with fruit",
      [50, 55],
    ),
    nar: foto(
      "1546548970-71785318a17b",
      3104,
      4656,
      "Bruna Branco",
      "flat-lay-photography-of-sliced-pomegranate-lime-and-lemon-7r1HxvVC7AY",
      "Portakal, greyfurt ve misket limonu dilimleri|Slices of orange, grapefruit and lime",
      [50, 50],
    ),
    dokum: foto(
      "1770164491218-995e4347e98f",
      4672,
      7008,
      "Hybrid Storytellers",
      "bartender-pouring-strawberry-cocktail-into-a-tall-glass-jQyiQQ5rNDc",
      "Uzun bardağa çilekli karışım döken bar ustası|A bartender pouring a strawberry mix into a tall glass",
      [50, 50],
    ),
  },
});
