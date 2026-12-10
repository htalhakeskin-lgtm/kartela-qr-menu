import { defineVenueInfo } from "../../../src/platform/menu/content";

/**
 * Kepçe Esnaf Lokantası bilgi sayfası (SCR-005). Kurgusal mekân: adres uydurmadır ve sayfadaki
 * demo notu bunu söyler; telefon ve WhatsApp geliştiricinin hattıdır (KURALLAR C, Demo). Pazar
 * kapalı, günün menüsüyle aynı. Yayından sonra sahibi panelden düzenler (Ayarlar, D-18b).
 */
export default defineVenueInfo({
  description: {
    tr: "Sirkeci'de 1968'den beri tezgâhtan seçilen tencere yemekleri; her gün değişen günün tenceresi, yarım porsiyon.",
    en: "Home-style pots chosen at the counter in Sirkeci since 1968; a daily-changing menu and half portions.",
    ar: "أطباق مطبوخة تختارها من المنضدة في سيركجي منذ 1968؛ قائمة تتغير يوميًا ونصف حصة.",
  },
  address: "Hocapaşa Mahallesi, Kepçeci Sokak No: 7, Fatih / İstanbul",
  mapUrl: "https://www.openstreetmap.org/#map=18/41.0142/28.9771",
  phone: "+905423115888",
  whatsapp: "+905423115888",
  hours: {
    "1": [{ open: "06:30", close: "20:00" }],
    "2": [{ open: "06:30", close: "20:00" }],
    "3": [{ open: "06:30", close: "20:00" }],
    "4": [{ open: "06:30", close: "20:00" }],
    "5": [{ open: "06:30", close: "20:00" }],
    "6": [{ open: "07:00", close: "17:00" }],
  },
  faq: [
    {
      q: {
        tr: "Yarım porsiyon var mı?",
        en: "Do you serve half portions?",
        ar: "هل تقدمون نصف حصة؟",
      },
      a: {
        tr: "Tencere yemeklerinde, zeytinyağlılarda ve pilavlarda var; fiyatı menüde ikinci sütunda.",
        en: "For pots, olive oil dishes and rice, yes: the price is in the second column.",
        ar: "نعم للأطباق المطبوخة وأطباق زيت الزيتون والأرز، والسعر في العمود الثاني.",
      },
    },
    {
      q: {
        tr: "Pazar açık mısınız?",
        en: "Are you open on Sunday?",
        ar: "هل أنتم مفتوحون يوم الأحد؟",
      },
      a: {
        tr: "Pazar kapalıyız; cumartesi 17:00'ye kadar açığız.",
        en: "We are closed on Sunday and open until 5 pm on Saturday.",
        ar: "نغلق يوم الأحد، ونفتح يوم السبت حتى الساعة 17:00.",
      },
    },
    {
      q: { tr: "Helal mi?", en: "Is the meat halal?", ar: "هل اللحم حلال؟" },
      a: {
        tr: "Bütün etlerimiz helal kesimdir; menüde ürünlerin yanında yazar.",
        en: "All our meat is halal; it is marked on each dish.",
        ar: "جميع لحومنا حلال، ومذكور ذلك بجانب كل طبق.",
      },
    },
    {
      q: {
        tr: "Kartla ödeme alıyor musunuz?",
        en: "Do you take cards?",
        ar: "هل تقبلون البطاقات؟",
      },
      a: { tr: "Evet, bütün kartları alıyoruz.", en: "Yes, all cards.", ar: "نعم، جميع البطاقات." },
    },
  ],
  allergenStatement: {
    tr: "Mutfağımızda gluten, süt, yumurta ve sert kabuklu yemişler kullanılır; çapraz bulaşma olabilir. Alerjinizi siparişten önce söyleyin.",
    en: "Our kitchen uses gluten, milk, eggs and nuts; cross-contact is possible. Please tell us about allergies before ordering.",
    ar: "يستخدم مطبخنا الغلوتين والحليب والبيض والمكسرات، وقد يحدث تلامس. أخبرنا بالحساسية قبل الطلب.",
  },
});
