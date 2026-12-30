import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "meze-tepsisi",
    kind: "item_story",
    title: m("Tepsi masaya gelir|The tray comes to you"),
    summary: m("Meze menüden değil, gözle seçilir.|Meze are chosen by eye, not from a page."),
    cover: "haydari",
    items: ["haydari", "topik", "fava"],
  },
  {
    slug: "topik",
    kind: "chef_note",
    title: m("Topik üç gün sürer|Topik takes three days"),
    summary: m("Ermeni mutfağından gelen sabır işi.|A patient dish from the Armenian kitchen."),
    items: ["topik"],
  },
]);
