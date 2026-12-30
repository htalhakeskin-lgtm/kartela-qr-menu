import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/duble/home.tsx'te. */
export default defineHome({
  title: { tr: "Duble · Beşiktaş smash burger", en: "Duble · smash burgers in Beşiktaş" },
  description: {
    tr: "Beşiktaş'ta sıcak sacda ince köfte: burgerin katları, 90 gramdan başlayan boylar, gece servisi ve paket.",
    en: "Thin patties on a hot griddle in Beşiktaş: the burger layer by layer, sizes from 90 grams, late nights and takeaway.",
  },
  photos: {
    hero: foto(
      "1586190848861-99aa4a171e90",
      5304,
      5304,
      "David Foodphototasty",
      "burger-with-lettuce-and-tomato-E94j3rMcxlw",
      "Siyah zeminde peynirli, marullu burger|A cheeseburger with lettuce on black",
      [50, 55],
    ),
    duble: foto(
      "1757834787931-ddd70f3379a5",
      4896,
      3264,
      "Stanley Kustamin",
      "a-juicy-cheeseburger-with-lettuce-and-tomato-egC8A3EWFms",
      "Tahta üstünde peyniri akan burger|A burger with melting cheese on a board",
      [50, 55],
    ),
    patates: foto(
      "1767065703793-7012f5fced19",
      3000,
      4495,
      "Diego Arenas de Rodrigo",
      "juicy-burger-with-lettuce-tomato-and-fries-AFX6POIAG-w",
      "Kalın köfteli burger, arkada patates|A thick burger with fries behind it",
      [50, 60],
    ),
    beyaz: foto(
      "1761076879115-97f22dc68755",
      3903,
      5866,
      "lalo Hernandez",
      "a-juicy-double-cheeseburger-with-toppings-on-white-background-G6WTPJx9BjQ",
      "Beyaz zeminde çift köfteli burger|A double burger on a white ground",
      [50, 55],
    ),
    soslu: foto(
      "1776260486895-a35357e2505b",
      5161,
      6881,
      "engin akyurt",
      "juicy-burger-with-lettuce-tomato-and-sauces-gSefxKUbrIM",
      "Köfte, peynir ve domates çok yakından|Patty, cheese and tomato very close",
      [50, 55],
    ),
  },
});
