import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "kasa",
    kind: "supplier",
    title: m("Menüyü kasa yazar|The crate writes the menu"),
    summary: m(
      "Salı sabahı gelen kasada ne varsa çarşamba akşamı tabakta.|What arrives on Tuesday morning is on the plate on Wednesday night.",
    ),
    cover: "hasat-kasasi",
    items: ["firin-pancar", "domates-tabagi"],
  },
  {
    slug: "soluk-satirlar",
    kind: "chef_note",
    title: m("Soluk satırlar neden duruyor|Why some lines are faded"),
    summary: m(
      "Mevsimi geçen yemek silinmez, sırasını bekler.|A dish out of season is not deleted; it waits its turn.",
    ),
    items: ["ayva", "yer-elmasi"],
  },
]);
