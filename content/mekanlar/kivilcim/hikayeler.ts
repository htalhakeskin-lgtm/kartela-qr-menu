import { defineStories } from "../../../src/platform/menu/content";
import { m } from "../_yazim";

export default defineStories([
  {
    slug: "kor",
    kind: "item_story",
    title: m("Alev değil, kor pişirir|Embers cook, flames burn"),
    summary: m(
      "Kömür yandıktan bir saat sonra ilk şiş konur.|The first skewer goes on an hour after lighting.",
    ),
    cover: "ocak-basi",
    items: ["adana", "kuzu-sis"],
  },
  {
    slug: "zirh",
    kind: "chef_note",
    title: m("Neden makine değil zırh|Why a blade, not a machine"),
    summary: m("Et ezilmez, kesilir.|Meat is cut, not crushed."),
    items: ["adana", "urfa"],
  },
]);
