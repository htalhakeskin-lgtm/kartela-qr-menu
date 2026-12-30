import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "bicagin-yonu",
    kind: "item_story",
    title: m("Bıçak tek yöne gider|The knife goes one way"),
    summary: m(
      "Balık testere gibi kesilmez; tek çekişte ayrılır.|Fish is not sawn; it parts in one pull.",
    ),
    cover: "ton-kesimi",
    items: ["ton-nigiri", "nigiri-tabagi"],
  },
  {
    slug: "once-hafif",
    kind: "guide",
    collection: "nasil-yenir",
    title: m("Hafiften yağlıya|From light to rich"),
    summary: m("Levrekle başlayın, somonla bitirin.|Start with sea bass, finish with salmon."),
    items: ["levrek-nigiri", "somon-nigiri"],
  },
]);
