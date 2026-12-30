import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "mevsim-takvimi",
    kind: "item_story",
    title: m("Balığın da mevsimi var|Fish has seasons too"),
    summary: m(
      "Lüfer eylülü, kalkan ocağı bekler.|Bluefish waits for September, turbot for January.",
    ),
    cover: "izgara-balik",
    items: ["lufer", "kalkan", "hamsi-tava"],
  },
  {
    slug: "livar-nedir",
    kind: "chef_note",
    title: m("Livar ne demek|What a livar is"),
    summary: m("Teknede balığı diri tutan havuz.|The well that keeps fish alive on a boat."),
    items: ["levrek"],
  },
]);
