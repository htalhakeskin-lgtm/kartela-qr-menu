import { defineStories } from "../../../src/platform/menu/content";

/**
 * Kepçe'nin Keşfet hikâyeleri (D-39): ocakların sabah altıda yandığı tezgâh ve ustanın notu.
 * Gövdeler hikayeler/{slug}.{dil}.md. Mekân ve usta kurgusaldır. İlk hikâyenin kapağı tezgâh
 * görünümünde menünün açılış görselidir (K-62).
 */
export default defineStories([
  {
    slug: "sabah-altida",
    kind: "item_story",
    title: {
      tr: "Sabah altıda ocaklar yanar",
      en: "The stoves are lit at six",
      ar: "تُشعل المواقد في السادسة صباحًا",
    },
    summary: {
      tr: "Kuru fasulye bir gece önceden ıslatılır; tencere öğleye kadar kısık ateşte kalır.",
      en: "The beans soak overnight; the pot stays on a low flame until noon.",
      ar: "تُنقع الفاصولياء من الليلة السابقة، ويبقى القدر على نار هادئة حتى الظهر.",
    },
    cover: "tencere-fasulye",
    items: ["kuru-fasulye", "pirinc-pilavi"],
  },
  {
    slug: "ustanin-notu",
    kind: "chef_note",
    title: {
      tr: "Ustanın notu: yarım porsiyon",
      en: "From the cook: half portions",
      ar: "ملاحظة الطاهي: نصف حصة",
    },
    summary: {
      tr: "İki yarım, bir tamdan iyidir: aynı öğünde iki tencerenin tadına bakın.",
      en: "Two halves beat one full: taste two pots in one meal.",
      ar: "نصفان أفضل من حصة كاملة: تذوق قدرين في وجبة واحدة.",
    },
    items: ["etli-nohut", "zeytinyagli-taze-fasulye"],
  },
]);
