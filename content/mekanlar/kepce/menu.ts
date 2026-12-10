import { defineMenuContent, type MenuContentInput } from "../../../src/platform/menu/content";

/**
 * Kepçe Esnaf Lokantası menüsü (D-39, konsept A "Tezgâh camı", K-62). Kurgusal bir Sirkeci
 * lokantası: 45 ürün, Türkçe + İngilizce + Arapça.
 *
 * - Tencere yemekleri yalnızca "Günün tenceresi"nde: her iş günü beş tencere; pazar kapalı
 *   (BR-MST-005, boş günün menüsü).
 * - Sulu yemek, zeytinyağlı ve pilavın yarım porsiyonu var; tezgâh görünümü iki fiyat sütununda
 *   gösterir.
 * - Uç durumlar: Arapça açıklaması eksik iki ürün (Türkçeye düşer, BR-MNU-003), günlük adedi
 *   azalan karnıyarık, mevsimlik ayva tatlısı.
 * - Fotoğraf az (K-23): iki ürün ve Keşfet kapağı; kayıt docs/gorsel-kaynaklari.md.
 *
 * Bileşen ve enerji her üründe var (REQ-005). Değerler tipik bir porsiyon için tahmindir,
 * laboratuvar ölçümü değildir.
 */
type Text = { tr: string; en?: string; ar?: string };
const t = (tr: string, en: string, ar?: string): Text => (ar ? { tr, en, ar } : { tr, en });

type Item = MenuContentInput["items"][number];

/** A dish with a full and a half portion (lokanta: "yarım porsiyon"). */
const portions = (full: string, half: string): Item["prices"] => [
  { amount: full, default: true },
  { unit: "half", amount: half },
];

const items: Item[] = [
  // Çorbalar
  {
    slug: "mercimek-corbasi",
    name: t("Mercimek çorbası", "Red lentil soup", "شوربة العدس"),
    description: t(
      "Süzme kırmızı mercimek, tereyağında kırmızı biber; yanında limon.",
      "Smooth red lentil soup with paprika butter and a lemon wedge.",
      "شوربة عدس أحمر ناعمة بزبدة الفلفل الأحمر مع شريحة ليمون.",
    ),
    ingredients: t(
      "Kırmızı mercimek, havuç, kuru soğan, tereyağı, un, pul biber, tuz, limon",
      "Red lentils, carrot, onion, butter, wheat flour, chilli flakes, salt, lemon",
      "عدس أحمر، جزر، بصل، زبدة، دقيق القمح، فلفل أحمر، ملح، ليمون",
    ),
    allergens: ["milk", "gluten"],
    diets: ["vegetarian"],
    energyKcal: 220,
    portionG: 300,
    image: "mercimek-corbasi",
    prices: [{ amount: "140" }],
  },
  {
    slug: "ezogelin-corbasi",
    name: t("Ezogelin çorbası", "Ezogelin soup", "شوربة إيزوجلين"),
    description: t(
      "Mercimek, bulgur ve pirinç; kuru nane ile.",
      "Lentils, bulgur and rice with dried mint.",
      "عدس وبرغل وأرز مع النعناع المجفف.",
    ),
    ingredients: t(
      "Kırmızı mercimek, bulgur, pirinç, domates salçası, tereyağı, kuru nane, pul biber",
      "Red lentils, bulgur, rice, tomato paste, butter, dried mint, chilli flakes",
      "عدس أحمر، برغل، أرز، معجون طماطم، زبدة، نعناع مجفف، فلفل أحمر",
    ),
    allergens: ["gluten", "milk"],
    diets: ["vegetarian"],
    spiceLevel: 1,
    energyKcal: 240,
    portionG: 300,
    prices: [{ amount: "140" }],
  },
  {
    slug: "yayla-corbasi",
    name: t("Yayla çorbası", "Yoghurt and mint soup", "شوربة اللبن بالنعناع"),
    description: t(
      "Yoğurtlu, pirinçli; naneli tereyağıyla.",
      "Yoghurt and rice soup with mint butter.",
    ),
    ingredients: t(
      "Yoğurt, pirinç, yumurta sarısı, un, tereyağı, kuru nane, tuz",
      "Yoghurt, rice, egg yolk, wheat flour, butter, dried mint, salt",
      "لبن، أرز، صفار بيض، دقيق القمح، زبدة، نعناع مجفف، ملح",
    ),
    allergens: ["milk", "eggs", "gluten"],
    diets: ["vegetarian"],
    energyKcal: 210,
    portionG: 300,
    prices: [{ amount: "140" }],
  },
  {
    slug: "tavuk-suyu-corbasi",
    name: t("Tavuk suyu çorbası", "Chicken broth soup", "شوربة مرق الدجاج"),
    description: t(
      "Didiklenmiş tavuk ve şehriye; limonla.",
      "Shredded chicken and vermicelli in broth, with lemon.",
      "دجاج مفتت وشعيرية في المرق مع الليمون.",
    ),
    ingredients: t(
      "Tavuk, tavuk suyu, arpa şehriye, havuç, tereyağı, limon, karabiber",
      "Chicken, chicken stock, orzo pasta, carrot, butter, lemon, black pepper",
      "دجاج، مرق دجاج، شعيرية لسان العصفور، جزر، زبدة، ليمون، فلفل أسود",
    ),
    allergens: ["gluten", "milk", "celery"],
    diets: ["halal"],
    energyKcal: 190,
    portionG: 300,
    prices: [{ amount: "150" }],
  },

  // Tencere (yalnızca günün menüsünde)
  {
    slug: "kuru-fasulye",
    name: t("Kuru fasulye", "White bean stew", "فاصولياء بيضاء مطبوخة"),
    description: t(
      "Gece ıslatılır, sabah kuzu etiyle ağır ateşte pişer.",
      "Soaked overnight, slow-cooked in the morning with lamb.",
      "تُنقع ليلًا وتُطهى صباحًا على نار هادئة مع لحم الضأن.",
    ),
    ingredients: t(
      "Kuru fasulye, kuzu eti, kuru soğan, domates salçası, biber salçası, tereyağı, tuz",
      "Dried white beans, lamb, onion, tomato paste, pepper paste, butter, salt",
      "فاصولياء بيضاء مجففة، لحم ضأن، بصل، معجون طماطم، معجون فلفل، زبدة، ملح",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 430,
    portionG: 350,
    image: "kuru-fasulye",
    prices: portions("290", "190"),
    pairings: [{ item: "pirinc-pilavi", note: t("Pilavsız olmaz.", "Never without rice.") }],
  },
  {
    slug: "etli-nohut",
    name: t("Etli nohut", "Chickpea and beef stew", "حمص باللحم"),
    description: t(
      "Dana kuşbaşı ve nohut, salçalı suyunda.",
      "Diced beef and chickpeas in a tomato broth.",
      "قطع لحم بقري مع الحمص في مرق الطماطم.",
    ),
    ingredients: t(
      "Nohut, dana eti, kuru soğan, domates salçası, tereyağı, karabiber, tuz",
      "Chickpeas, beef, onion, tomato paste, butter, black pepper, salt",
      "حمص، لحم بقري، بصل، معجون طماطم، زبدة، فلفل أسود، ملح",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 410,
    portionG: 350,
    prices: portions("280", "185"),
  },
  {
    slug: "orman-kebabi",
    name: t("Orman kebabı", "Forest kebab", "كباب الغابة"),
    description: t(
      "Dana eti, patates, bezelye ve havuç; tencerede.",
      "Beef with potato, peas and carrot, braised in the pot.",
      "لحم بقري مع البطاطس والبازلاء والجزر مطهو في القدر.",
    ),
    ingredients: t(
      "Dana eti, patates, bezelye, havuç, kuru soğan, domates, tereyağı, kekik",
      "Beef, potato, peas, carrot, onion, tomato, butter, thyme",
      "لحم بقري، بطاطس، بازلاء، جزر، بصل، طماطم، زبدة، زعتر",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 460,
    portionG: 350,
    prices: portions("360", "240"),
  },
  {
    slug: "tas-kebabi",
    name: t("Tas kebabı", "Tas kebab", "طاس كباب"),
    description: t(
      "Kuşbaşı dana, soğan ve salçayla iyice yumuşayana kadar.",
      "Diced beef braised with onion and tomato paste until tender.",
      "لحم بقري مقطع مطهو مع البصل ومعجون الطماطم حتى يطرى.",
    ),
    ingredients: t(
      "Dana eti, kuru soğan, domates salçası, tereyağı, un, karabiber, tuz",
      "Beef, onion, tomato paste, butter, wheat flour, black pepper, salt",
      "لحم بقري، بصل، معجون طماطم، زبدة، دقيق القمح، فلفل أسود، ملح",
    ),
    allergens: ["milk", "gluten"],
    diets: ["halal"],
    energyKcal: 480,
    portionG: 300,
    prices: portions("380", "250"),
  },
  {
    slug: "karniyarik",
    name: t("Karnıyarık", "Stuffed aubergine", "باذنجان محشي باللحم"),
    description: t(
      "Kızarmış patlıcan, kıymalı iç, üstünde domates ve biber.",
      "Fried aubergine filled with minced meat, topped with tomato and pepper.",
      "باذنجان مقلي محشو باللحم المفروم مع الطماطم والفلفل.",
    ),
    ingredients: t(
      "Patlıcan, dana kıyma, kuru soğan, domates, sivri biber, sarımsak, ayçiçek yağı, maydanoz",
      "Aubergine, minced beef, onion, tomato, green pepper, garlic, sunflower oil, parsley",
      "باذنجان، لحم بقري مفروم، بصل، طماطم، فلفل أخضر، ثوم، زيت دوار الشمس، بقدونس",
    ),
    diets: ["gluten_free", "lactose_free", "halal"],
    energyKcal: 440,
    portionG: 320,
    prices: portions("320", "210"),
    availability: { dailyLimit: 24, remainingToday: 3 },
  },
  {
    slug: "hunkar-begendi",
    name: t("Hünkâr beğendi", "Sultan's delight", "هونكار بيندي"),
    description: t(
      "Közlenmiş patlıcan beğendi üstünde kuzu yahni.",
      "Lamb stew on a smoky aubergine and cheese purée.",
    ),
    ingredients: t(
      "Kuzu eti, patlıcan, süt, kaşar peyniri, tereyağı, un, kuru soğan, domates",
      "Lamb, aubergine, milk, kashar cheese, butter, wheat flour, onion, tomato",
      "لحم ضأن، باذنجان، حليب، جبن قشقوان، زبدة، دقيق القمح، بصل، طماطم",
    ),
    allergens: ["milk", "gluten"],
    diets: ["halal"],
    energyKcal: 560,
    portionG: 330,
    prices: portions("420", "280"),
  },
  {
    slug: "etli-taze-fasulye",
    name: t("Etli taze fasulye", "Green beans with beef", "فاصولياء خضراء باللحم"),
    description: t(
      "Ayşe kadın fasulye, dana eti ve domatesle.",
      "Flat green beans with beef and tomato.",
      "فاصولياء خضراء مع اللحم البقري والطماطم.",
    ),
    ingredients: t(
      "Taze fasulye, dana eti, domates, kuru soğan, tereyağı, tuz",
      "Green beans, beef, tomato, onion, butter, salt",
      "فاصولياء خضراء، لحم بقري، طماطم، بصل، زبدة، ملح",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 320,
    portionG: 330,
    prices: portions("300", "200"),
  },
  {
    slug: "izmir-kofte",
    name: t("İzmir köfte", "Izmir meatballs", "كفتة إزمير"),
    description: t(
      "Fırında patates ve biberle, domates sosunda.",
      "Meatballs baked with potato and pepper in tomato sauce.",
      "كفتة مخبوزة مع البطاطس والفلفل في صلصة الطماطم.",
    ),
    ingredients: t(
      "Dana kıyma, patates, sivri biber, domates, bayat ekmek, yumurta, kuru soğan, kimyon",
      "Minced beef, potato, green pepper, tomato, breadcrumbs, egg, onion, cumin",
      "لحم بقري مفروم، بطاطس، فلفل أخضر، طماطم، خبز مجفف، بيض، بصل، كمون",
    ),
    allergens: ["gluten", "eggs"],
    diets: ["halal"],
    energyKcal: 520,
    portionG: 350,
    prices: portions("330", "220"),
  },
  {
    slug: "sebzeli-guvec",
    name: t("Sebzeli güveç", "Vegetable casserole", "طاجن الخضار"),
    description: t(
      "Patlıcan, kabak, biber ve domates; toprak güveçte.",
      "Aubergine, courgette, pepper and tomato baked in clay.",
      "باذنجان وكوسا وفلفل وطماطم مخبوزة في الفخار.",
    ),
    ingredients: t(
      "Patlıcan, kabak, patates, sivri biber, domates, kuru soğan, zeytinyağı, sarımsak",
      "Aubergine, courgette, potato, green pepper, tomato, onion, olive oil, garlic",
      "باذنجان، كوسا، بطاطس، فلفل أخضر، طماطم، بصل، زيت زيتون، ثوم",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 280,
    portionG: 350,
    prices: portions("250", "165"),
  },
  {
    slug: "etli-bamya",
    name: t("Etli bamya", "Okra with lamb", "بامية باللحم"),
    description: t(
      "Küçük bamya, kuzu eti ve limonla ekşitilmiş.",
      "Baby okra and lamb, sharpened with lemon.",
      "بامية صغيرة مع لحم الضأن والليمون.",
    ),
    ingredients: t(
      "Bamya, kuzu eti, domates, kuru soğan, limon, tereyağı, tuz",
      "Okra, lamb, tomato, onion, lemon, butter, salt",
      "بامية، لحم ضأن، طماطم، بصل، ليمون، زبدة، ملح",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 330,
    portionG: 320,
    prices: portions("340", "225"),
  },

  // Izgara & fırın
  {
    slug: "izgara-kofte",
    name: t("Izgara köfte", "Grilled meatballs", "كفتة مشوية"),
    description: t(
      "Piyaz ve közlenmiş biberle.",
      "With bean salad and charred pepper.",
      "مع سلطة الفاصولياء وفلفل مشوي.",
    ),
    ingredients: t(
      "Dana kıyma, kuzu kıyma, bayat ekmek, kuru soğan, kimyon, karabiber, tuz, sivri biber",
      "Minced beef, minced lamb, breadcrumbs, onion, cumin, black pepper, salt, green pepper",
      "لحم بقري مفروم، لحم ضأن مفروم، خبز مجفف، بصل، كمون، فلفل أسود، ملح، فلفل أخضر",
    ),
    allergens: ["gluten"],
    diets: ["halal"],
    energyKcal: 580,
    portionG: 250,
    prices: [{ amount: "360" }],
  },
  {
    slug: "tavuk-sis",
    name: t("Tavuk şiş", "Chicken skewer", "شيش طاووق"),
    description: t(
      "Yoğurtlu marine, bulgur pilavı üstünde.",
      "Yoghurt-marinated chicken on bulgur pilaf.",
      "دجاج متبل باللبن على برغل.",
    ),
    ingredients: t(
      "Tavuk göğsü, yoğurt, biber salçası, zeytinyağı, sarımsak, bulgur, domates",
      "Chicken breast, yoghurt, pepper paste, olive oil, garlic, bulgur, tomato",
      "صدر دجاج، لبن، معجون فلفل، زيت زيتون، ثوم، برغل، طماطم",
    ),
    allergens: ["milk", "gluten"],
    diets: ["halal"],
    energyKcal: 540,
    portionG: 300,
    prices: [{ amount: "320" }],
  },
  {
    slug: "firin-tavuk",
    name: t("Fırın tavuk", "Roast chicken", "دجاج بالفرن"),
    description: t(
      "Patatesle fırında; çeyrek tavuk.",
      "A quarter chicken roasted with potatoes.",
      "ربع دجاجة مشوية بالفرن مع البطاطس.",
    ),
    ingredients: t(
      "Tavuk but, patates, kuru soğan, domates, kekik, zeytinyağı, tuz",
      "Chicken leg, potato, onion, tomato, thyme, olive oil, salt",
      "فخذ دجاج، بطاطس، بصل، طماطم، زعتر، زيت زيتون، ملح",
    ),
    diets: ["gluten_free", "lactose_free", "halal"],
    energyKcal: 610,
    portionG: 380,
    prices: [{ amount: "300" }],
  },
  {
    slug: "kuzu-tandir",
    name: t("Kuzu tandır", "Slow-roast lamb", "لحم ضأن تندير"),
    description: t(
      "Gece boyunca fırında; pilav üstünde.",
      "Roasted overnight, served on rice.",
      "مشوي طوال الليل ويقدم على الأرز.",
    ),
    ingredients: t(
      "Kuzu kol, pirinç, tereyağı, kuru soğan, defne yaprağı, karabiber, tuz",
      "Lamb shoulder, rice, butter, onion, bay leaf, black pepper, salt",
      "كتف ضأن، أرز، زبدة، بصل، ورق الغار، فلفل أسود، ملح",
    ),
    allergens: ["milk"],
    diets: ["gluten_free", "halal"],
    energyKcal: 720,
    portionG: 350,
    prices: [{ amount: "540" }],
  },
  {
    slug: "kasarli-pide",
    name: t("Kaşarlı pide", "Cheese pide", "بيدا بالجبن"),
    description: t(
      "Taş fırında, tereyağı sürülmüş.",
      "Stone-oven flatbread with melted kashar, brushed with butter.",
      "خبز بيدا من الفرن الحجري بالجبن والزبدة.",
    ),
    ingredients: t(
      "Buğday unu, kaşar peyniri, tereyağı, yumurta, maya, tuz",
      "Wheat flour, kashar cheese, butter, egg, yeast, salt",
      "دقيق القمح، جبن قشقوان، زبدة، بيض، خميرة، ملح",
    ),
    allergens: ["gluten", "milk", "eggs"],
    diets: ["vegetarian"],
    energyKcal: 780,
    portionG: 280,
    prices: [{ amount: "260" }],
  },

  // Zeytinyağlılar
  {
    slug: "zeytinyagli-taze-fasulye",
    name: t("Zeytinyağlı taze fasulye", "Green beans in olive oil", "فاصولياء خضراء بزيت الزيتون"),
    description: t(
      "Soğuk servis; domates ve soğanla.",
      "Served cold, with tomato and onion.",
      "تقدم باردة مع الطماطم والبصل.",
    ),
    ingredients: t(
      "Taze fasulye, domates, kuru soğan, zeytinyağı, şeker, tuz",
      "Green beans, tomato, onion, olive oil, sugar, salt",
      "فاصولياء خضراء، طماطم، بصل، زيت زيتون، سكر، ملح",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 190,
    portionG: 250,
    prices: portions("200", "135"),
  },
  {
    slug: "imam-bayildi",
    name: t("İmam bayıldı", "Imam bayildi", "إمام بايلدي"),
    description: t(
      "Bütün patlıcan, bol soğan ve sarımsakla.",
      "Whole aubergine with plenty of onion and garlic.",
      "باذنجان كامل مع الكثير من البصل والثوم.",
    ),
    ingredients: t(
      "Patlıcan, kuru soğan, sarımsak, domates, sivri biber, zeytinyağı, maydanoz",
      "Aubergine, onion, garlic, tomato, green pepper, olive oil, parsley",
      "باذنجان، بصل، ثوم، طماطم، فلفل أخضر، زيت زيتون، بقدونس",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 260,
    portionG: 250,
    prices: portions("220", "145"),
  },
  {
    slug: "zeytinyagli-enginar",
    name: t("Zeytinyağlı enginar", "Artichoke in olive oil", "خرشوف بزيت الزيتون"),
    description: t(
      "Bezelye, havuç ve dereotuyla.",
      "With peas, carrot and dill.",
      "مع البازلاء والجزر والشبت.",
    ),
    ingredients: t(
      "Enginar, bezelye, havuç, patates, zeytinyağı, limon, dereotu, şeker",
      "Artichoke, peas, carrot, potato, olive oil, lemon, dill, sugar",
      "خرشوف، بازلاء، جزر، بطاطس، زيت زيتون، ليمون، شبت، سكر",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 210,
    portionG: 250,
    prices: portions("240", "160"),
  },
  {
    slug: "yaprak-sarma",
    name: t("Yaprak sarma", "Stuffed vine leaves", "ورق عنب محشي"),
    description: t(
      "Zeytinyağlı, kuş üzümlü ve fıstıklı iç.",
      "Vine leaves rolled around rice with currants and pine nuts.",
      "ورق عنب محشي بالأرز والزبيب والصنوبر.",
    ),
    ingredients: t(
      "Asma yaprağı, pirinç, kuru soğan, kuş üzümü, çam fıstığı, zeytinyağı, nane, limon",
      "Vine leaves, rice, onion, currants, pine nuts, olive oil, mint, lemon",
      "ورق عنب، أرز، بصل، زبيب، صنوبر، زيت زيتون، نعناع، ليمون",
    ),
    allergens: ["nuts"],
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 280,
    portionG: 200,
    prices: portions("230", "155"),
  },
  {
    slug: "barbunya-pilaki",
    name: t("Barbunya pilaki", "Borlotti beans in olive oil", "فاصولياء بربونيا بزيت الزيتون"),
    description: t(
      "Havuç ve patatesle, soğuk.",
      "With carrot and potato, served cold.",
      "مع الجزر والبطاطس، تقدم باردة.",
    ),
    ingredients: t(
      "Barbunya, havuç, patates, kuru soğan, sarımsak, domates, zeytinyağı, maydanoz",
      "Borlotti beans, carrot, potato, onion, garlic, tomato, olive oil, parsley",
      "فاصولياء بربونيا، جزر، بطاطس، بصل، ثوم، طماطم، زيت زيتون، بقدونس",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 240,
    portionG: 250,
    prices: portions("200", "135"),
  },

  // Pilav & makarna
  {
    slug: "pirinc-pilavi",
    name: t("Pirinç pilavı", "Rice pilaf", "أرز بالشعيرية"),
    description: t(
      "Tereyağlı, şehriyeli.",
      "Buttered rice with vermicelli.",
      "أرز بالزبدة والشعيرية.",
    ),
    ingredients: t(
      "Baldo pirinç, arpa şehriye, tereyağı, tavuk suyu, tuz",
      "Rice, orzo pasta, butter, chicken stock, salt",
      "أرز، شعيرية لسان العصفور، زبدة، مرق دجاج، ملح",
    ),
    allergens: ["milk", "gluten", "celery"],
    energyKcal: 330,
    portionG: 200,
    prices: portions("120", "80"),
  },
  {
    slug: "bulgur-pilavi",
    name: t("Bulgur pilavı", "Bulgur pilaf", "برغل مطبوخ"),
    description: t(
      "Domatesli, biberli.",
      "With tomato and green pepper.",
      "مع الطماطم والفلفل الأخضر.",
    ),
    ingredients: t(
      "Pilavlık bulgur, domates, sivri biber, kuru soğan, tereyağı, tuz",
      "Bulgur, tomato, green pepper, onion, butter, salt",
      "برغل، طماطم، فلفل أخضر، بصل، زبدة، ملح",
    ),
    allergens: ["gluten", "milk"],
    diets: ["vegetarian"],
    energyKcal: 300,
    portionG: 200,
    prices: portions("110", "75"),
  },
  {
    slug: "nohutlu-pilav",
    name: t("Nohutlu pilav", "Rice with chickpeas", "أرز بالحمص"),
    description: t(
      "Pirinç pilavı, haşlanmış nohutla.",
      "Rice pilaf with chickpeas.",
      "أرز مع الحمص المسلوق.",
    ),
    ingredients: t(
      "Baldo pirinç, nohut, tereyağı, tavuk suyu, tuz",
      "Rice, chickpeas, butter, chicken stock, salt",
      "أرز، حمص، زبدة، مرق دجاج، ملح",
    ),
    allergens: ["milk", "celery"],
    diets: ["gluten_free"],
    energyKcal: 380,
    portionG: 220,
    prices: portions("140", "95"),
  },
  {
    slug: "firin-makarna",
    name: t("Fırın makarna", "Baked macaroni", "مكرونة بالفرن"),
    description: t(
      "Beşamel ve kaşarla gratine.",
      "Macaroni baked with béchamel and kashar cheese.",
      "مكرونة مخبوزة بالبشاميل والجبن.",
    ),
    ingredients: t(
      "Makarna, süt, un, tereyağı, yumurta, kaşar peyniri, tuz",
      "Macaroni, milk, wheat flour, butter, egg, kashar cheese, salt",
      "مكرونة، حليب، دقيق القمح، زبدة، بيض، جبن قشقوان، ملح",
    ),
    allergens: ["gluten", "milk", "eggs"],
    diets: ["vegetarian"],
    energyKcal: 520,
    portionG: 280,
    prices: portions("180", "120"),
  },

  // Salata & meze
  {
    slug: "coban-salata",
    name: t("Çoban salata", "Shepherd's salad", "سلطة الراعي"),
    description: t(
      "Domates, salatalık, biber, soğan; nar ekşili.",
      "Tomato, cucumber, pepper and onion with pomegranate molasses.",
      "طماطم وخيار وفلفل وبصل مع دبس الرمان.",
    ),
    ingredients: t(
      "Domates, salatalık, sivri biber, kuru soğan, maydanoz, zeytinyağı, nar ekşisi, limon",
      "Tomato, cucumber, green pepper, onion, parsley, olive oil, pomegranate molasses, lemon",
      "طماطم، خيار، فلفل أخضر، بصل، بقدونس، زيت زيتون، دبس الرمان، ليمون",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 140,
    portionG: 250,
    prices: [{ amount: "120" }],
  },
  {
    slug: "piyaz",
    name: t("Piyaz", "Bean salad", "سلطة الفاصولياء"),
    description: t(
      "Fasulye, soğan ve yumurta; tahinsiz, sirkeli.",
      "White beans, onion and egg with vinegar dressing.",
      "فاصولياء بيضاء وبصل وبيض مع صلصة الخل.",
    ),
    ingredients: t(
      "Kuru fasulye, kuru soğan, haşlanmış yumurta, maydanoz, sirke, zeytinyağı, sumak",
      "White beans, onion, boiled egg, parsley, vinegar, olive oil, sumac",
      "فاصولياء بيضاء، بصل، بيض مسلوق، بقدونس، خل، زيت زيتون، سماق",
    ),
    allergens: ["eggs", "sulphites"],
    diets: ["vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 230,
    portionG: 200,
    prices: [{ amount: "130" }],
  },
  {
    slug: "cacik",
    name: t("Cacık", "Cacik", "جاجيك"),
    description: t(
      "Süzme yoğurt, salatalık, nane; soğuk.",
      "Strained yoghurt with cucumber and mint, served cold.",
      "لبن مصفى مع الخيار والنعناع، يقدم باردًا.",
    ),
    ingredients: t(
      "Yoğurt, salatalık, sarımsak, kuru nane, zeytinyağı, tuz",
      "Yoghurt, cucumber, garlic, dried mint, olive oil, salt",
      "لبن، خيار، ثوم، نعناع مجفف، زيت زيتون، ملح",
    ),
    allergens: ["milk"],
    diets: ["vegetarian", "gluten_free"],
    energyKcal: 110,
    portionG: 200,
    prices: [{ amount: "90" }],
  },
  {
    slug: "acili-ezme",
    name: t("Acılı ezme", "Spicy tomato relish", "إزمة حارة"),
    description: t(
      "İnce kıyılmış domates, biber ve nar ekşisi.",
      "Finely chopped tomato and pepper with pomegranate molasses.",
      "طماطم وفلفل مفرومة ناعمًا مع دبس الرمان.",
    ),
    ingredients: t(
      "Domates, sivri biber, kuru soğan, maydanoz, isot, nar ekşisi, zeytinyağı",
      "Tomato, green pepper, onion, parsley, isot pepper, pomegranate molasses, olive oil",
      "طماطم، فلفل أخضر، بصل، بقدونس، فلفل إيسوت، دبس الرمان، زيت زيتون",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    spiceLevel: 2,
    energyKcal: 90,
    portionG: 150,
    prices: [{ amount: "100" }],
  },
  {
    slug: "tursu-tabagi",
    name: t("Turşu tabağı", "Pickle plate", "طبق مخللات"),
    description: t(
      "Lahana, biber, havuç; ev turşusu.",
      "House pickles: cabbage, pepper and carrot.",
      "مخللات منزلية: ملفوف وفلفل وجزر.",
    ),
    ingredients: t(
      "Beyaz lahana, sivri biber, havuç, salatalık, sirke, tuz, sarımsak",
      "White cabbage, green pepper, carrot, cucumber, vinegar, salt, garlic",
      "ملفوف أبيض، فلفل أخضر، جزر، خيار، خل، ملح، ثوم",
    ),
    allergens: ["sulphites"],
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 40,
    portionG: 150,
    prices: [{ amount: "80" }],
  },

  // Tatlılar
  {
    slug: "firin-sutlac",
    name: t("Fırın sütlaç", "Baked rice pudding", "أرز بالحليب بالفرن"),
    description: t(
      "Güveçte, üstü kızarmış; tarçın isteğe bağlı.",
      "Baked in a clay dish with a browned top; cinnamon on request.",
      "مخبوز في وعاء فخاري بسطح محمر، والقرفة حسب الطلب.",
    ),
    ingredients: t(
      "Süt, pirinç, şeker, pirinç unu, vanilya",
      "Milk, rice, sugar, rice flour, vanilla",
      "حليب، أرز، سكر، دقيق الأرز، فانيليا",
    ),
    allergens: ["milk"],
    diets: ["vegetarian", "gluten_free"],
    energyKcal: 290,
    portionG: 200,
    prices: [{ amount: "150" }],
  },
  {
    slug: "kazandibi",
    name: t("Kazandibi", "Caramelised milk pudding", "كازانديبي"),
    description: t(
      "Tabanı yakılmış muhallebi.",
      "Milk pudding with a caramelised base.",
      "مهلبية بقاعدة مكرملة.",
    ),
    ingredients: t(
      "Süt, şeker, pirinç unu, nişasta, tereyağı, vanilya",
      "Milk, sugar, rice flour, corn starch, butter, vanilla",
      "حليب، سكر، دقيق الأرز، نشا، زبدة، فانيليا",
    ),
    allergens: ["milk"],
    diets: ["vegetarian", "gluten_free"],
    energyKcal: 300,
    portionG: 180,
    prices: [{ amount: "150" }],
  },
  {
    slug: "irmik-helvasi",
    name: t("İrmik helvası", "Semolina halva", "حلاوة السميد"),
    description: t(
      "Sütlü, çam fıstıklı; ılık.",
      "Semolina halva with milk and pine nuts, served warm.",
      "حلاوة السميد بالحليب والصنوبر، تقدم دافئة.",
    ),
    ingredients: t(
      "İrmik, süt, şeker, tereyağı, çam fıstığı",
      "Semolina, milk, sugar, butter, pine nuts",
      "سميد، حليب، سكر، زبدة، صنوبر",
    ),
    allergens: ["gluten", "milk", "nuts"],
    diets: ["vegetarian"],
    energyKcal: 380,
    portionG: 150,
    prices: [{ amount: "140" }],
  },
  {
    slug: "ayva-tatlisi",
    name: t("Ayva tatlısı", "Poached quince", "حلوى السفرجل"),
    description: t(
      "Karanfilli şerbette; kaymakla.",
      "Quince poached in clove syrup, with clotted cream.",
      "سفرجل مطهو في شراب القرنفل مع القشطة.",
    ),
    ingredients: t(
      "Ayva, şeker, karanfil, limon, kaymak",
      "Quince, sugar, cloves, lemon, clotted cream",
      "سفرجل، سكر، قرنفل، ليمون، قشطة",
    ),
    allergens: ["milk"],
    diets: ["vegetarian", "gluten_free"],
    energyKcal: 340,
    portionG: 220,
    prices: [{ amount: "180" }],
    availability: { seasons: [{ from: 10, to: 2 }] },
  },
  {
    slug: "revani",
    name: t("Revani", "Revani", "ريفاني"),
    description: t(
      "Şerbetli irmik keki, hindistan cevizli.",
      "Syrup-soaked semolina cake with coconut.",
      "كعكة السميد بالشراب وجوز الهند.",
    ),
    ingredients: t(
      "İrmik, buğday unu, yumurta, şeker, yoğurt, hindistan cevizi, limon",
      "Semolina, wheat flour, eggs, sugar, yoghurt, coconut, lemon",
      "سميد، دقيق القمح، بيض، سكر، لبن، جوز الهند، ليمون",
    ),
    allergens: ["gluten", "eggs", "milk"],
    diets: ["vegetarian"],
    energyKcal: 360,
    portionG: 130,
    prices: [{ amount: "130" }],
  },

  // İçecekler
  {
    slug: "ayran",
    kind: "drink",
    name: t("Ayran", "Ayran", "عيران"),
    description: t("Köpüklü, bakır taslarda.", "Frothy salted yoghurt drink.", "لبن رائب مملح."),
    ingredients: t("Yoğurt, su, tuz", "Yoghurt, water, salt", "لبن، ماء، ملح"),
    allergens: ["milk"],
    diets: ["vegetarian", "gluten_free"],
    energyKcal: 90,
    volumeMl: 300,
    prices: [{ amount: "50" }],
  },
  {
    slug: "salgam",
    kind: "drink",
    name: t("Şalgam", "Shalgam", "شلغم"),
    description: t("Acılı ya da acısız.", "Fermented purple carrot juice, hot or mild."),
    ingredients: t(
      "Mor havuç, şalgam, bulgur, su, tuz",
      "Purple carrot, turnip, bulgur, water, salt",
      "جزر بنفسجي، لفت، برغل، ماء، ملح",
    ),
    allergens: ["gluten"],
    diets: ["vegan", "vegetarian", "lactose_free"],
    energyKcal: 25,
    volumeMl: 300,
    prices: [{ amount: "50" }],
  },
  {
    slug: "cay",
    kind: "drink",
    name: t("Çay", "Turkish tea", "شاي تركي"),
    description: t("İnce belli bardakta.", "In a tulip glass.", "في كأس الشاي التركي."),
    ingredients: t("Siyah çay, su", "Black tea, water", "شاي أسود، ماء"),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 2,
    volumeMl: 100,
    prices: [{ amount: "30" }],
  },
  {
    slug: "turk-kahvesi",
    kind: "drink",
    name: t("Türk kahvesi", "Turkish coffee", "قهوة تركية"),
    description: t(
      "Cezvede; yanında lokum.",
      "Brewed in a cezve, with Turkish delight.",
      "تحضر في الركوة وتقدم مع الحلقوم.",
    ),
    ingredients: t(
      "Türk kahvesi, su, şeker isteğe göre; lokum: şeker, nişasta",
      "Turkish coffee, water, sugar to taste; Turkish delight: sugar, starch",
      "قهوة تركية، ماء، سكر حسب الرغبة؛ الحلقوم: سكر، نشا",
    ),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 60,
    volumeMl: 70,
    prices: [{ amount: "80" }],
  },
  {
    slug: "kompostosu",
    kind: "drink",
    name: t("Hoşaf", "Stewed fruit compote", "خشاف"),
    description: t(
      "Kuru kayısı ve üzümle, soğuk.",
      "Dried apricots and raisins in a cold syrup.",
      "مشمش مجفف وزبيب في شراب بارد.",
    ),
    ingredients: t(
      "Kuru kayısı, kuru üzüm, şeker, karanfil, su",
      "Dried apricots, raisins, sugar, cloves, water",
      "مشمش مجفف، زبيب، سكر، قرنفل، ماء",
    ),
    allergens: ["sulphites"],
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 140,
    volumeMl: 250,
    prices: [{ amount: "70" }],
  },
  {
    slug: "maden-suyu",
    kind: "drink",
    name: t("Maden suyu", "Sparkling mineral water", "مياه معدنية فوارة"),
    description: t("Sade, şişede.", "Plain, in the bottle.", "سادة، في زجاجة."),
    ingredients: t("Doğal maden suyu", "Natural mineral water", "مياه معدنية طبيعية"),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 0,
    volumeMl: 200,
    prices: [{ amount: "40" }],
  },
  {
    slug: "su",
    kind: "drink",
    name: t("Su", "Still water", "ماء"),
    description: t("Kapalı şişe.", "Sealed bottle.", "زجاجة مغلقة."),
    ingredients: t("İçme suyu", "Drinking water", "مياه شرب"),
    diets: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
    energyKcal: 0,
    volumeMl: 500,
    prices: [{ amount: "20" }],
  },
];

export default defineMenuContent({
  images: {
    "mercimek-corbasi": {
      source: "unsplash",
      url: "https://images.unsplash.com/photo-1605909388460-74ec8b204127",
      width: 3024,
      height: 3780,
      photographer: "Jezebel Rose",
      sourcePage: "https://unsplash.com/photos/soup-in-white-ceramic-bowl-KGw62KtHzxA",
      alt: {
        tr: "Ahşap masada beyaz kâsede maydanozlu mercimek çorbası, yukarıdan",
        en: "Red lentil soup with parsley in a white bowl on a wooden table, from above",
        ar: "شوربة عدس مع البقدونس في وعاء أبيض على طاولة خشبية، من الأعلى",
      },
      focal: [50, 45],
    },
    "kuru-fasulye": {
      source: "unsplash",
      url: "https://images.unsplash.com/photo-1779119867390-c64f66cd02b8",
      width: 3984,
      height: 5976,
      photographer: "tommao wang",
      sourcePage:
        "https://unsplash.com/photos/white-beans-in-tomato-sauce-served-in-a-white-bowl-IcSyeAnOj6k",
      alt: {
        tr: "Beyaz kâsede salçalı suyunda kuru fasulye",
        en: "White beans in a tomato broth in a white bowl",
        ar: "فاصولياء بيضاء في مرق الطماطم في وعاء أبيض",
      },
      focal: [45, 60],
    },
    "tencere-fasulye": {
      source: "unsplash",
      url: "https://images.unsplash.com/photo-1602873520153-ec56ca3c205b",
      width: 4000,
      height: 6000,
      photographer: "P.O.sitive Negative",
      sourcePage: "https://unsplash.com/photos/cooked-food-in-black-cooking-pot-6mCyvI55hTY",
      alt: {
        tr: "Ocakta buharı tüten siyah tencerede salçalı fasulye",
        en: "Beans in tomato broth steaming in a black pot",
        ar: "فاصولياء في مرق الطماطم يتصاعد منها البخار في قدر أسود",
      },
      focal: [50, 62],
    },
  },

  items,

  menus: [
    {
      slug: "gunun-tenceresi",
      kind: "daily",
      name: t("Günün tenceresi", "Today's pots", "قدور اليوم"),
      // Pazar kapalı: listesi olmayan gün boş günün menüsüdür (BR-MST-005).
      daily: {
        weekdays: {
          "1": ["kuru-fasulye", "etli-taze-fasulye", "karniyarik", "sebzeli-guvec", "tas-kebabi"],
          "2": ["etli-nohut", "izmir-kofte", "hunkar-begendi", "sebzeli-guvec", "etli-bamya"],
          "3": ["kuru-fasulye", "orman-kebabi", "karniyarik", "sebzeli-guvec", "etli-taze-fasulye"],
          "4": ["etli-nohut", "tas-kebabi", "hunkar-begendi", "izmir-kofte", "sebzeli-guvec"],
          "5": ["kuru-fasulye", "orman-kebabi", "karniyarik", "etli-bamya", "sebzeli-guvec"],
          "6": ["kuru-fasulye", "etli-nohut", "izmir-kofte", "sebzeli-guvec"],
        },
        days: 14,
      },
    },
    {
      slug: "tezgah",
      name: t("Her gün tezgâhta", "On the counter every day", "على المنضدة كل يوم"),
      sections: [
        {
          name: t("Çorbalar", "Soups", "شوربات"),
          items: ["mercimek-corbasi", "ezogelin-corbasi", "yayla-corbasi", "tavuk-suyu-corbasi"],
        },
        {
          name: t("Zeytinyağlılar", "Olive oil dishes", "أطباق بزيت الزيتون"),
          description: t("Soğuk servis edilir.", "Served cold.", "تقدم باردة."),
          items: [
            "zeytinyagli-taze-fasulye",
            "imam-bayildi",
            "zeytinyagli-enginar",
            "yaprak-sarma",
            "barbunya-pilaki",
          ],
        },
        {
          name: t("Pilav & makarna", "Rice & pasta", "أرز ومعكرونة"),
          items: ["pirinc-pilavi", "bulgur-pilavi", "nohutlu-pilav", "firin-makarna"],
        },
        {
          name: t("Izgara & fırın", "Grill & oven", "مشويات وفرن"),
          items: ["izgara-kofte", "tavuk-sis", "firin-tavuk", "kuzu-tandir", "kasarli-pide"],
        },
        {
          name: t("Salata & meze", "Salads & meze", "سلطات ومقبلات"),
          items: ["coban-salata", "piyaz", "cacik", "acili-ezme", "tursu-tabagi"],
        },
        {
          name: t("Tatlılar", "Desserts", "حلويات"),
          items: ["firin-sutlac", "kazandibi", "irmik-helvasi", "ayva-tatlisi", "revani"],
        },
        {
          name: t("İçecekler", "Drinks", "مشروبات"),
          items: ["ayran", "salgam", "cay", "turk-kahvesi", "kompostosu", "maden-suyu", "su"],
        },
      ],
    },
  ],
});
