import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "uzun-kahvalti",
    kind: "item_story",
    title: m("Kahvaltı bir öğün değil|Breakfast is not a meal"),
    summary: m("Üç demlik çay süren bir oturmadır.|It is a sitting that lasts three pots of tea."),
    cover: "kahvalti-sofrasi",
    items: ["serpme", "menemen"],
  },
  {
    slug: "bakir-sahan",
    kind: "chef_note",
    title: m("Neden bakır|Why copper"),
    summary: m("Isı kenara kadar aynı gider.|The heat reaches the edge evenly."),
    items: ["sucuklu-yumurta", "mihlama"],
  },
]);
