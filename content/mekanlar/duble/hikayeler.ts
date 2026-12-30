import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "ince-kofte",
    kind: "item_story",
    title: m("Köfteyi neden eziyoruz|Why we smash the patty"),
    summary: m("Kalın tek köfte yerine ince iki köfte.|Two thin patties instead of one thick one."),
    cover: "duble-yakin",
    items: ["duble", "klasik"],
  },
  {
    slug: "iki-kez",
    kind: "chef_note",
    title: m("Patates iki kez kızarır|Fries go in twice"),
    summary: m("Önce içi pişer, sonra dışı.|First the inside, then the outside."),
    items: ["patates"],
  },
]);
