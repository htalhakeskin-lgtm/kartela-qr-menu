import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "on-sekiz-saat",
    kind: "item_story",
    title: m("Bir ekmek on sekiz saat|One loaf, eighteen hours"),
    summary: m(
      "Akşam yoğrulur, sabah yedi buçukta raftadır.|Kneaded in the evening, on the shelf at half past seven.",
    ),
    cover: "ekmek-rafi",
    items: ["eksi-maya", "cavdar"],
  },
  {
    slug: "bayat-yok",
    kind: "chef_note",
    title: m("Dünün kruvasanı|Yesterday's croissant"),
    summary: m(
      "Artan ürün çöpe değil, bademe gider.|What is left goes to almonds, not to the bin.",
    ),
    items: ["bademli-kruvasan", "peksimet"],
  },
]);
