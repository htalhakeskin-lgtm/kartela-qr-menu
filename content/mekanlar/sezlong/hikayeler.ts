import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "kucuk-koy",
    kind: "item_story",
    title: m("Küçük koyun on dört şezlongu|Fourteen sunbeds on a small cove"),
    summary: m("Daha fazlası sığar, koymuyoruz.|More would fit; we leave them out."),
    cover: "sahil",
    items: ["limonata", "karpuz"],
  },
  {
    slug: "catalsiz",
    kind: "chef_note",
    title: m("Çatalsız menü|A menu without forks"),
    summary: m(
      "Islak elle yenemeyen yemek listeye girmez.|If wet hands cannot eat it, it is not on the list.",
    ),
    items: ["karides-taco", "kalamar"],
  },
]);
