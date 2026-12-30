import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/sahanda/home.tsx'te. */
export default defineHome({
  title: { tr: "Sahanda · Ayvalık kahvaltısı", en: "Sahanda · breakfast in Ayvalık" },
  description: {
    tr: "Ayvalık'ta bakır sahanda kahvaltı: sofranın haritası, üreticilerimiz, yürüyüş rotası ve kalabalık sofralar.",
    en: "Breakfast in copper pans in Ayvalık: a map of the table, our producers, a walk through town and big groups.",
  },
  photos: {
    hero: foto(
      "1614800443187-cc573044fa19",
      3637,
      2433,
      "Elif Nur",
      "white-ceramic-bowl-with-soup-and-bread-0-BNgxJhmOg",
      "Mavi tabaklarla kurulmuş köy kahvaltısı|A village breakfast set on blue plates",
      [50, 50],
    ),
    sofra: foto(
      "1633040243823-6bf8d4edb0ec",
      6240,
      4160,
      "Ömer Haktan Bulut",
      "a-table-topped-with-lots-of-different-types-of-food-NQkB9ohmb8s",
      "Üstten görünen dolu kahvaltı sofrası|A full breakfast table seen from above",
      [50, 50],
    ),
    tabaklar: foto(
      "1647772809798-f34d785c981c",
      4000,
      6000,
      "Lala Azizli",
      "a-table-topped-with-lots-of-plates-of-food-I3hr1j192Mo",
      "Küçük tabaklarla dolu masa|A table covered with small plates",
      [50, 50],
    ),
    cay: foto(
      "1768566108465-dde1e43a0493",
      3600,
      2133,
      "Yasin Onus",
      "pouring-dark-liquid-into-a-small-glass-at-a-meal-PBai9m7RQS0",
      "Kahvaltıda ince belli bardağa dökülen çay|Tea poured into a small glass at breakfast",
      [50, 50],
    ),
    sokak: foto(
      "1683488721249-6accf6b578f7",
      3904,
      6960,
      "Önur Durgut",
      "a-cobblestone-street-lined-with-colorful-buildings-bJFsPnL5EbY",
      "Renkli evlerin sıralandığı taş sokak|A cobbled street lined with colourful houses",
      [50, 55],
    ),
    tepe: foto(
      "1645352248876-010f1cd84ecc",
      4928,
      3264,
      "Deniz Demirci",
      "a-view-of-a-city-and-a-lake-from-a-hill-2H-gA1r1UwA",
      "Tepeden kasaba ve deniz|The town and the sea from the hill",
      [50, 50],
    ),
    iskele: foto(
      "1645342015449-d7b2ebc04b7b",
      4928,
      3264,
      "Deniz Demirci",
      "a-red-and-white-boat-docked-at-a-pier-ZuoFi1BUSK4",
      "İskeleye bağlı kırmızı beyaz tekne|A red and white boat tied at the pier",
      [50, 55],
    ),
  },
});
