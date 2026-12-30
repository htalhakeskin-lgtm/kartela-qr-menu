import { defineHome } from "../../../src/platform/theme/home/content";
import { foto } from "../_yazim";

/** Ana sayfanın adı, açıklaması ve fotoğrafları (K-68); düzen src/themes/kivilcim/home.tsx'te. */
export default defineHome({
  title: { tr: "Kıvılcım Ocakbaşı · Adana", en: "Kıvılcım · charcoal hearth in Adana" },
  description: {
    tr: "Adana'da on sekiz sandalyeli kömür ocağı: ateşin haritası, zırh kıyması, taş fırın ve dışarıya ocak kurulumu.",
    en: "Eighteen chairs around a charcoal hearth in Adana: the map of the fire, hand-chopped mince, the stone oven and catering.",
  },
  photos: {
    hero: foto(
      "1597353811858-fbb7ce0a9ca6",
      5254,
      3503,
      "Julia Zyablova",
      "a-close-up-of-a-pile-of-wood-and-fire-A1oEyeLb2oE",
      "Kararan kömürlerin arasından sıçrayan kıvılcımlar|Sparks flying from darkening coals",
      [50, 50],
    ),
    alev: foto(
      "1748362885463-a19be2920f88",
      3648,
      5472,
      "Edward Lawrence",
      "burning-embers-and-flames-ignite-brightly-3iI_5QlJ6aU",
      "Alev almış meşe kömürü|Oak charcoal on fire",
      [50, 60],
    ),
    sis: foto(
      "1597354060917-2c56d7467f73",
      6000,
      4000,
      "Julia Zyablova",
      "grilled-meat-on-black-charcoal-grill-schAGL1WcC0",
      "Mangalda kızaran şiş etler|Skewered meat browning on the grill",
      [50, 50],
    ),
    izgara: foto(
      "1682794213908-767bce4ad897",
      3648,
      5472,
      "OmAr Taha",
      "a-close-up-of-a-grill-with-food-on-it-UUIgQ38ghP8",
      "Ocakta sıra sıra şişler|Rows of skewers over the hearth",
      [50, 55],
    ),
    tepsi: foto(
      "1796227507586-091da84c3e5d",
      9147,
      5166,
      "Hakan Çınar",
      "grilled-eggplant-and-meat-kebab-platter-TV-Ulxiwvu4",
      "Köz patlıcan, domates ve kebap tabakları|Plates of kebab with charred aubergine and tomato",
      [50, 50],
    ),
    firin: foto(
      "1772758632504-361aa9d14a19",
      6712,
      4475,
      "Yasin Onus",
      "baker-placing-flatbreads-into-a-brick-oven-84b2HqIgbQM",
      "Taş fırına hamur süren usta|A baker sliding flatbread into the brick oven",
      [50, 50],
    ),
  },
});
