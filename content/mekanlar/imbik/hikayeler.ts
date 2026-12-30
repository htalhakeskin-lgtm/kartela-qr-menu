import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "damitilmamis",
    kind: "item_story",
    title: m("Alkolsüz bardağın emeği|The work in an alcohol-free glass"),
    summary: m(
      "Şurup bir gece, çay altı saat bekler.|The syrup waits overnight, the tea six hours.",
    ),
    cover: "mor-serinlik",
    items: ["nar-kekik", "isli-cay"],
  },
  {
    slug: "tuz",
    kind: "chef_note",
    title: m("Bir tutam tuz|A pinch of salt"),
    summary: m("Tuz acıyı kısar, meyveyi açar.|Salt turns bitterness down and fruit up."),
    items: ["salatalik-tuz", "cikolata"],
  },
]);
