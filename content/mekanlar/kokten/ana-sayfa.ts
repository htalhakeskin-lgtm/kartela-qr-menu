import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/kokten/home.tsx'te. */
export default defineHome({
  title: { tr: "Kökten · Alsancak bitkisel mutfak", en: "Kökten · plant kitchen in Alsancak" },
  description: {
    tr: "Alsancak'ta tamamı bitkisel mutfak: toprağın katmanları, atıksız mutfak, haftanın kâsesi ve ofis öğle yemeği.",
    en: "A fully plant-based kitchen in Alsancak: layer by layer into the soil, zero waste, the weekly bowl and office lunches.",
  },
  photos: {
    hero: foto(
      "1770351445539-da6f0e5daf9f",
      3476,
      5214,
      "Tim Mossholder",
      "freshly-harvested-beets-piled-at-a-market-stall-KoRtsvYNkLs",
      "Toprağı üstünde, yeni sökülmüş pancarlar|Beetroot just pulled, soil still on it",
      [50, 55],
    ),
    pazi: foto(
      "1772575201954-f566427031c7",
      5152,
      7728,
      "Raelle Cameron",
      "red-chard-growing-in-a-lush-garden-vJHrC-pIYiM",
      "Bahçede büyüyen kırmızı pazı|Red chard growing in a garden",
      [50, 50],
    ),
    biber: foto(
      "1593105544559-ecb03bf76f82",
      6000,
      4000,
      "Emma-Jane Hobden",
      "green-and-red-chili-peppers-lFxgx7Snyfw",
      "Saplarıyla uzanan iki demet pancar|Two bunches of beetroot with their stems",
      [50, 50],
    ),
    kase: foto(
      "1675092789086-4bd2b93ffc69",
      4802,
      3532,
      "Martin Baron",
      "a-bowl-filled-with-fruit-and-vegetables-on-top-of-a-table-PBgbIbOsprk",
      "Avokado, turp, edamame, portakal ve yenir çiçekli kâse|A bowl of avocado, radish, edamame, orange and an edible flower",
      [50, 50],
    ),
    salata: foto(
      "1787813583468-798079ccbb02",
      4160,
      2768,
      "JAEGON LEE",
      "bowl-of-rice-and-vegetables-qXbhi37xgoc",
      "Pirinç, nohut, patates ve yeşillik dolu ahşap kâseyi tutan eller|Hands holding a wooden bowl of rice, chickpeas, potatoes and greens",
      [50, 55],
    ),
    humus: foto(
      "1484980972926-edee96e0960d",
      3840,
      5760,
      "Brooke Lark",
      "hummus-bowl-with-herbs-and-pomegranate-oaz0raysASk",
      "Çiçek ve kuruyemişle süslü yeşil salata|A green salad with flowers and nuts",
      [50, 50],
    ),
    kasa: foto(
      "1757513671720-e95bb606ac82",
      3449,
      5173,
      "Veronica White",
      "fresh-beets-with-green-leaves-in-a-wooden-crate-9xYw9PGCSS0",
      "Ahşap kasada yapraklı pancarlar|Beetroot with its leaves in a wooden crate",
      [50, 50],
    ),
  },
});
