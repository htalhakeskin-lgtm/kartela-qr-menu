import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "uc-perde",
    kind: "item_story",
    title: m("Yemek üç perdede oynanır|Dinner plays in three acts"),
    summary: m("Servis zili tiyatronun gongudur.|The kitchen bell is the theatre gong."),
    cover: "sahne",
    items: ["suflor", "basrol", "alkis"],
  },
  {
    slug: "eski-sinema",
    kind: "item_story",
    title: m("Perde eski sinemadan kaldı|The curtain came with the cinema"),
    summary: m("Salonun koltukları gitti, perdesi kaldı.|The seats went, the curtain stayed."),
    cover: "kirmizi-perde",
    items: ["sahne-tozu"],
  },
]);
