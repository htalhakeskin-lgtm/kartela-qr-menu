import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { platformDefaults } from "@/config/platform-defaults";
import { pageMetadata } from "@/lib/seo";
import { getVenue, venueOrigin } from "@/platform/tenant/registry";

/**
 * Platform introduction and case study (SCR-050; REQ-034, D-38): what Kartela is, the venues it
 * runs (phone shots of their own pages, public/vitrin, made by portfolyo/araclar/vitrin.mjs),
 * a short case study and the request's path from a venue's domain to its rows. Static.
 */
export const metadata: Metadata = pageMetadata({
  title: "Kartela · Çok mekânlı QR menü",
  description: platformDefaults.seo.defaultDescription,
  path: "/",
});

/** A phone shot (390 × 844 @3x, stored at 640 and 960 px wide). */
const shot = (name: string) => `/vitrin/${name}/960.webp`;
const PHONE = { width: 960, height: 2077 } as const;

const rakim = getVenue("rakim");
const rakimUrl = rakim ? venueOrigin(rakim) : null;

/** Every venue, one per kind of place (K-66): slug, shot of its home page (K-68), kind, what only this site does. */
const VENUES = [
  [
    "rakim",
    "rakim-gunduz",
    "Üçüncü dalga kahveci",
    "Site bir yükseklik kesiti: tepeden Moda'ya iner",
  ],
  ["merdane", "merdane", "Taze makarna", "Sayfa, açılmış bir makarna kutusu gibi okunur"],
  ["sezlong", "sezlong", "Plaj barı", "Kaydırdıkça güneş koyun üstünden geçer"],
  ["kivilcim", "kivilcim", "Ocakbaşı", "Açılışta kor; hangi saatte sandalye boş, yazıyor"],
  ["duble", "duble", "Burger", "Burger kaydırdıkça katmanlarına ayrılır"],
  ["yosun", "yosun", "Sushi", "On iki tabure, parçalar ustanın sırasıyla geçer"],
  ["sahanda", "sahanda", "Kahvaltı", "Yumurtanın kıvamını siz ayarlarsınız"],
  ["perde", "perde", "Konsept restoran", "Perde açılır, akşam üç perdede oynar"],
  ["livar", "livar", "Balıkçı", "Balığın tekneden tabağa saat saat yolu"],
  ["revak", "revak", "Otel oda servisi", "Kemerden Ayasofya görünür, önce tarih sorulur"],
  ["kepce", "kepce-tezgah", "Esnaf lokantası", "Ocağın 04.30'da başlayan günü, üç dilde"],
  ["makam", "makam", "Meyhane", "Ud telleri titrer, haftanın programı makam makam"],
  ["peksimet", "peksimet", "Fırın", "Hamurun on sekiz saati bir kadranda döner"],
  ["imbik", "imbik", "Kokteyl barı", "Barın periyodik tablosu ve formül gibi içkiler"],
  ["hasat", "hasat", "Mevsim restoranı", "Tarla almanağı: sıralar, yol ve uzun masa"],
  ["kokten", "kokten", "Bitkisel mutfak", "Sayfa yapraktan köke doğru kazılır"],
].flatMap(([slug = "", image = "", kind = "", text = ""]) => {
  const venue = getVenue(slug);
  return venue ? [{ slug, image, kind, text, name: venue.name, href: venueOrigin(venue) }] : [];
});

/** Two more pages of one venue: the design holds past the first screen. */
const INSIDE = [
  {
    image: "rakim-aksam",
    alt: "Rakım'ın menüsü akşam takımında: koyu zeminde espresso bölümü, ürün adları, fiyatlar ve küçük fotoğraflar",
    title: "Rakım · akşam",
    text: 'Saat 19:00\'dan sonra aynı menü "Gece defteri" takımına geçer. Renkler sayfa boyanmadan önce seçilir; ekran yanıp sönmez.',
    href: rakimUrl ? `${rakimUrl}/menu` : null,
  },
  {
    image: "rakim-kesfet",
    alt: 'Rakım\'ın Keşfet sayfası: kahve ağacı fotoğrafı ve "Deniz seviyesinden 2.100 metreye" başlıklı yazı',
    title: "Rakım · Keşfet",
    text: "Menünün yanında mekânın kendi anlattıkları: çekirdeğin yolu, demleme rehberleri. Hikâyeler ürünlere bağlanır.",
    href: rakimUrl ? `${rakimUrl}/kesfet` : null,
  },
] as const;

const CASE = [
  {
    term: "Sorun",
    text: "Mekânlar ya PDF menü asıyor ya da her mekânın birbirine benzediği hazır bir servisi kullanıyor. Fiyat değişince basılı liste ile dijital menü ayrışıyor; alerjen ve enerji bilgisi eksik kalıyor.",
  },
  {
    term: "Yaklaşım",
    text: "Tek menü motoru, tema sözleşmesi ve kiracı yalıtımı. Her mekân kendi alan adında, kendi yerleşimi, yazı tipi ve imza etkileşimiyle açılır; menü verisi, fiyat listeleri ve istatistik aynı kaynaktan gelir.",
  },
  {
    term: "Sonuç",
    text: "Menü sayfaları statik ve önbellekte; ziyaretçi veritabanını beklemez. Bir mekânın teması başka mekânın paketine girmez; mekânlar arası veri sızıntısı her değişiklikte testle denetlenir.",
  },
] as const;

const FACTS = [
  ["16 tasarım", "kahveciden otel oda servisine, tek motor"],
  ["227 KB", "mekân sayfası başına ilk yük JS bütçesi"],
  ["3 dil", "Türkçe, İngilizce, Arapça (sağdan sola)"],
  ["Çerezsiz", "istatistik: okutma, aranan ama bulunamayan"],
] as const;

const FLOW = [
  {
    label: "Alan adı",
    value: "rakim-kahve.vercel.app",
    text: "Gelen adres, derleme anında mekân kaydından üretilen yönlendirme kurallarıyla çözülür.",
  },
  {
    label: "Tema ağacı",
    value: "/tema-rakim/…",
    text: "Her temanın kendi kök düzeni, yazı tipi ve bileşenleri; menü statik üretilir.",
  },
  {
    label: "Kiracı kapsamı",
    value: "withVenue()",
    text: "Her sorgu kısıtlı veritabanı rolüyle, mekânın kimliği işleme yazılarak çalışır.",
  },
  {
    label: "Veritabanı",
    value: "PostgreSQL · RLS",
    text: "Satır düzeyi güvenlik ve mekânlı bileşik anahtarlar başka mekânın satırını göstermez.",
  },
] as const;

export default function PlatformHome() {
  return (
    <main>
      {/* Phone: title, then the venues' own screens to swipe through, then the text (GK-01). */}
      <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 pt-8 pb-16 md:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-y-14 lg:pt-16">
        <h1 className="px-4 text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:px-0 md:text-6xl">
          Her mekâna kendi sitesi ve menüsü, tek altyapıdan.
        </h1>
        <div className="order-last px-4 md:px-0 lg:order-none">
          <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
            {platformDefaults.description} Aşağıdaki on altı mekân kurgusal, siteleri ve menüleri
            canlı.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            {rakimUrl ? (
              <a
                href={rakimUrl}
                className="inline-flex min-h-12 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground"
              >
                Rakım&apos;ın sitesini açın
              </a>
            ) : null}
            <Link
              href="/panel/giris"
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              Panel demosuna girin
            </Link>
          </div>
        </div>
        <ul
          aria-label="Mekânlar"
          className="flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:grid md:grid-cols-3 md:gap-x-6 md:gap-y-14 md:overflow-visible md:px-0 lg:col-span-2 lg:grid-cols-4"
        >
          {VENUES.map((venue, index) => (
            <li key={venue.slug} className="w-[74vw] max-w-[19rem] shrink-0 snap-start md:w-auto">
              <a href={venue.href} className="group block">
                <span className="block overflow-hidden rounded-[1.75rem] border-[5px] border-foreground bg-foreground">
                  <Image
                    src={shot(venue.image)}
                    width={PHONE.width}
                    height={PHONE.height}
                    priority={index === 0}
                    sizes="(min-width: 1024px) 254px, (min-width: 768px) 30vw, 74vw"
                    alt={`${venue.name} sitesinin telefondaki ilk ekranı`}
                    className="aspect-[390/660] w-full object-cover object-top"
                  />
                </span>
                <span className="mt-4 flex items-baseline justify-between gap-3">
                  <h2 className="text-xl font-semibold underline-offset-4 group-hover:underline">
                    {venue.name}
                  </h2>
                  <span className="text-end text-sm text-muted-foreground">{venue.kind}</span>
                </span>
                <span className="mt-1 block leading-snug">{venue.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="icerisi" className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="icerisi" className="text-2xl font-semibold tracking-tight md:text-3xl">
              Tasarım ilk ekranda bitmez
            </h2>
            <p className="mt-3 max-w-[30rem] leading-relaxed text-muted-foreground">
              Menü, fiyat, seçenek ve müsaitlik kuralları ortak. Yerleşim, yazı, gezinme ve imza
              etkileşimi her mekânın kendisine ait; bir temanın kodu başka mekânın sayfasına inmez.
            </p>
          </div>
          <ul className="grid gap-12 sm:grid-cols-2 lg:gap-10">
            {INSIDE.map((entry) => (
              <li key={entry.image} className="flex flex-col">
                <div className="w-full max-w-[19rem] overflow-hidden rounded-[1.75rem] border-[5px] border-foreground bg-foreground">
                  <Image
                    src={shot(entry.image)}
                    width={PHONE.width}
                    height={PHONE.height}
                    sizes="304px"
                    alt={entry.alt}
                    className="aspect-[390/660] w-full object-cover object-top"
                  />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{entry.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{entry.text}</p>
                {entry.href ? (
                  <a
                    href={entry.href}
                    className="mt-3 inline-flex min-h-11 items-center self-start font-medium underline underline-offset-4"
                  >
                    Canlı sayfayı açın
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="vaka" className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <h2 id="vaka" className="text-2xl font-semibold tracking-tight md:text-3xl">
            Vaka çalışması
          </h2>
          <div>
            <dl className="divide-y divide-border">
              {CASE.map((entry) => (
                <div
                  key={entry.term}
                  className="grid gap-2 py-6 first:pt-0 sm:grid-cols-[8rem_1fr]"
                >
                  <dt className="font-semibold">{entry.term}</dt>
                  <dd className="max-w-[42rem] leading-relaxed text-muted-foreground">
                    {entry.text}
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-border pt-8 md:grid-cols-4">
              {FACTS.map(([value, label]) => (
                <li key={label}>
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
                  <p className="mt-1 text-sm leading-snug text-muted-foreground">{label}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="mimari" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="mimari" className="text-2xl font-semibold tracking-tight md:text-3xl">
            Bir isteğin yolu
          </h2>
          <p className="mt-3 max-w-[40rem] leading-relaxed text-muted-foreground">
            Misafir QR&apos;ı okuttuğunda adres mekânı, mekân temasını, tema da yalnızca o mekânın
            verisini bulur.
          </p>
          <ol className="mt-10 grid gap-3 lg:grid-cols-4 lg:gap-0">
            {FLOW.map((step, index) => (
              <li
                key={step.label}
                className="relative rounded-lg border border-border bg-background p-5 lg:rounded-none lg:border-e-0 lg:first:rounded-s-lg lg:last:rounded-e-lg lg:last:border-e"
              >
                <p className="font-mono text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, "0")} · {step.label}
                </p>
                <p className="mt-2 font-mono text-sm font-semibold break-words">{step.value}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                {index < FLOW.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-3 left-8 z-10 grid size-6 place-items-center rounded-full border border-border bg-background text-xs text-muted-foreground lg:top-1/2 lg:right-0 lg:bottom-auto lg:left-auto lg:translate-x-1/2 lg:-translate-y-1/2"
                  >
                    <span className="lg:hidden">↓</span>
                    <span className="hidden lg:inline">→</span>
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
