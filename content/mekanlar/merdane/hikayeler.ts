import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "sabahin-hamuru",
    kind: "item_story",
    title: m("Hamur sabah yedide açılır|The dough is rolled at seven"),
    summary: m("Un, yumurta ve yarım saatlik sabır.|Flour, eggs and half an hour of patience."),
    cover: "hamur-acma",
    items: ["mantarli", "dana-ragu"],
  },
  {
    slug: "hangi-kesim",
    kind: "chef_note",
    title: m("Hangi sosa hangi kesim|Which shape for which sauce"),
    summary: m(
      "Geniş şerit ağır sosu, ince şerit hafif sosu taşır.|Wide ribbons carry heavy sauces, thin ones light sauces.",
    ),
    items: ["dana-ragu", "limonlu"],
  },
]);
