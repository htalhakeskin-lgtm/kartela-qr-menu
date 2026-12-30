import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "tepsi",
    kind: "item_story",
    title: m("Tepsi iki kez kapıyı çalar|The tray knocks twice"),
    summary: m(
      "Bir kez sessizce, bir kez kahve soğumadan.|Once softly, once before the coffee cools.",
    ),
    cover: "yatakta-kahvalti",
    items: ["tepsi-kahvalti"],
  },
  {
    slug: "gece-mutfagi",
    kind: "chef_note",
    title: m("Gece mutfağı|The night kitchen"),
    summary: m(
      "Gece tek kişi çalışır; liste de ona göre kısa.|One person works at night, so the list is short.",
    ),
    items: ["gece-tostu", "ihlamur"],
  },
]);
