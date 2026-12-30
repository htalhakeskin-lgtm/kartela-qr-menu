import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "yapragindan-koke",
    kind: "item_story",
    title: m("Yaprağından köküne|From leaf to root"),
    summary: m(
      "Pancarın yaprağı çorbaya, kabuğu turşuya gider.|Beet leaves go to soup, peels to pickle.",
    ),
    cover: "yesil-tabak",
    items: ["kase", "humus"],
  },
  {
    slug: "taklit-degil",
    kind: "chef_note",
    title: m("Taklit etmiyoruz|We do not imitate"),
    summary: m(
      "Mantar mantar gibi kokar, iyi de kokar.|A mushroom smells of mushroom, and that is good.",
    ),
    items: ["mantar-doner", "karnabahar"],
  },
]);
