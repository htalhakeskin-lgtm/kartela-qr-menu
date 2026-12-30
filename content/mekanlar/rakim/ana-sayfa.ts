import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/rakim/home.tsx'te. */
export default defineHome({
  title: { tr: "Rakım Kahve Kavurma · Moda", en: "Rakım Coffee Roasters · Moda" },
  description: {
    tr: "Moda'da kendi çekirdeğini kavuran kahveci: Guji'den fincana kavurma takvimi, çekirdek rafı, cumartesi tadımı.",
    en: "A coffee bar in Moda that roasts its own beans: the roast calendar, the bean shelf and Saturday cuppings.",
  },
  photos: {
    hero: foto(
      "1511537190424-bbbab87ac5eb",
      7360,
      4912,
      "Yanapi Senaud",
      "person-pouring-coffee-beans-on-a-machine-6HR8vpjYUHo",
      "Kavurma makinesine çekirdek boşaltan kavurucu|A roaster pouring beans into the machine",
      [50, 45],
    ),
    kavurma: foto(
      "1607681034540-2c46cc71896d",
      6771,
      4515,
      "Tim Mossholder",
      "coffee-roasting-in-playa-del-carmen-YC6RVdoTtIk",
      "Kavrulan çekirdekleri kürekle karıştıran el|A hand turning roasted beans with a scoop",
      [50, 50],
    ),
    cekirdek: foto(
      "1777383505116-4c736a35ad38",
      3563,
      5334,
      "Khanh Do",
      "freshly-roasted-coffee-beans-in-a-roaster-Lk4UzBF6vss",
      "Soğutma tepsisinde yeni kavrulmuş çekirdekler|Freshly roasted beans in the cooling tray",
      [50, 55],
    ),
    demleme: foto(
      "1558996111-47c0eab5f737",
      3431,
      5147,
      "René Porter",
      "person-pours-hot-water-in-cups-VXIOMNlnSos",
      "Tadım fincanlarına sıcak su döken el|A hand pouring hot water into cupping bowls",
      [50, 55],
    ),
    tadim: foto(
      "1558996260-4bac67dbd110",
      5472,
      3648,
      "René Porter",
      "person-mixing-black-coffee-7RYrEvbqFM8",
      "Tadım kaşığıyla kahvenin kabuğunu kıran kişi|Breaking the crust of a cupping bowl with a spoon",
      [50, 50],
    ),
    fincan: foto(
      "1619860703338-9c70a1af6a63",
      5360,
      3573,
      "Choi sungwoo",
      "person-pouring-coffee-on-coffee-cup-XiyR0BXRIsI",
      "Barda iki dripper'la filtre kahve demleyen barista|A barista brewing two pour-overs at the bar",
      [50, 50],
    ),
    salon: foto(
      "1759269106058-a52e5ac35e01",
      4160,
      6240,
      "Aleksey Cherenkevich",
      "wooden-table-with-chairs-and-flower-vase-c9BaR5Qdrmc",
      "Ahşap masada beyaz çiçekler, yanında yeşil deri sandalye|White flowers on a wooden table beside a green leather chair",
      [50, 96],
    ),
  },
});
