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
const kepce = getVenue("kepce");
const kepceUrl = kepce ? venueOrigin(kepce) : null;

const SHOWCASE = [
  {
    image: "rakim-aksam",
    alt: "Rakım'ın menüsü akşam takımında: koyu zeminde espresso bölümü, ürün adları, fiyatlar ve küçük fotoğraflar",
    title: "Rakım · akşam",
    text: 'Saat 19:00\'dan sonra aynı menü "Gece defteri" takımına geçer. Renkler sayfa boyanmadan önce seçilir; ekran yanıp sönmez.',
    href: rakimUrl,
  },
  {
    image: "rakim-kesfet",
    alt: 'Rakım\'ın Keşfet sayfası: kahve ağacı fotoğrafı ve "Deniz seviyesinden 2.100 metreye" başlıklı yazı',
    title: "Rakım · Keşfet",
    text: "Menünün yanında mekânın kendi anlattıkları: çekirdeğin yolu, demleme rehberleri. Hikâyeler ürünlere bağlanır.",
    href: rakimUrl ? `${rakimUrl}/kesfet` : null,
  },
  {
    image: "kepce-tezgah",
    alt: "Kepçe Esnaf Lokantası'nın menüsü hazır tema Sade'nin tezgâh görünümünde: krem zeminde günün tencereleri, tam ve yarım porsiyon fiyatı iki sütunda",
    title: "Kepçe · hazır tema Sade",
    text: "Özel tasarımı olmayan mekân hazır temadan bir görünüm seçer: renkler, yazı tipi, yerleşim. Kepçe'de günün tencereleri ve yarım porsiyon iki fiyat sütununda.",
    href: kepceUrl,
  },
] as const;

/** The other sample venues (D-41…D-54), one per kind of place: slug, kind, what the menu does there. */
const SAMPLES = [
  ["merdane", "Taze makarna", "Sos menüden, kesim ürünün içinden"],
  ["hasat", "Restoran", "Mevsimi geçen yemek döneceği ayı yazar"],
  ["yosun", "Sushi", "Adet fiyatı ve günlük kalan sayısı"],
  ["perde", "Konsept restoran", "Üç perdelik menü ve parolalı gizli liste"],
  ["livar", "Balıkçı", "Kiloyla fiyat, av mevsimi"],
  ["makam", "Meyhane", "Tek ve paylaşmalık meze"],
  ["kivilcim", "Ocakbaşı", "Bir, bir buçuk ve duble porsiyon"],
  ["imbik", "Kokteyl barı", "Alkolsüz karışımlar önde"],
  ["peksimet", "Fırın", "Ekmeğin sıradaki çıkış saati"],
  ["sahanda", "Kahvaltı", "Kişi başı serpme ve sahanlar"],
  ["duble", "Burger", "Köfte sayısı ve ekler seçilir"],
  ["sezlong", "Plaj barı", "Karekod şezlong numarasını bilir"],
  ["revak", "Otel oda servisi", "Kahvaltı, gün boyu ve gece menüsü"],
  ["kokten", "Bitkisel mutfak", "Kâsenizi kendiniz kurarsınız"],
].flatMap(([slug = "", kind = "", text = ""]) => {
  const venue = getVenue(slug);
  return venue ? [{ slug, kind, text, name: venue.name, href: venueOrigin(venue) }] : [];
});

const CASE = [
  {
    term: "Sorun",
    text: "Mekânlar ya PDF menü asıyor ya da her mekânın birbirine benzediği hazır bir servisi kullanıyor. Fiyat değişince basılı liste ile dijital menü ayrışıyor; alerjen ve enerji bilgisi eksik kalıyor.",
  },
  {
    term: "Yaklaşım",
    text: "Tek menü motoru, tema sözleşmesi ve kiracı yalıtımı. Her mekân kendi alan adında, kendi yazı tipi ve renkleriyle açılır; menü verisi, fiyat listeleri ve istatistik aynı kaynaktan gelir.",
  },
  {
    term: "Sonuç",
    text: "Menü sayfaları statik ve önbellekte; ziyaretçi veritabanını beklemez. Bir mekânın teması başka mekânın paketine girmez; mekânlar arası veri sızıntısı her değişiklikte testle denetlenir.",
  },
] as const;

const FACTS = [
  ["16 tür", "kahveciden otel oda servisine, tek motor"],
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
      {/* Phone: title, then the dominant image in the first screen, then the text (GK-01). */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pt-8 pb-16 md:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16 lg:pt-16">
        <div className="contents lg:block">
          <div>
            <p className="font-mono text-xs tracking-[0.12em] text-muted-foreground">
              kafe · restoran · bar
            </p>
            <h1 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">
              Her mekâna kendi menüsü, tek altyapıdan.
            </h1>
          </div>
          <div className="order-last lg:mt-6">
            <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              {platformDefaults.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              {rakimUrl ? (
                <a
                  href={rakimUrl}
                  className="inline-flex min-h-12 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground"
                >
                  Rakım&apos;ın menüsünü açın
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
        </div>
        <figure className="mx-auto w-full max-w-[17rem] sm:max-w-[19rem] lg:max-w-[21rem]">
          <div className="overflow-hidden rounded-[2rem] border-[6px] border-foreground bg-foreground">
            <Image
              src={shot("rakim-gunduz")}
              width={PHONE.width}
              height={PHONE.height}
              priority
              sizes="(min-width: 1024px) 324px, (min-width: 640px) 292px, 260px"
              alt="Rakım'ın telefonda açılan menüsü: öne çıkan V60 fotoğrafı, ürün adları ve fiyatlar"
              className="aspect-[390/700] w-full object-cover object-top"
            />
          </div>
          <figcaption className="mt-3 text-center text-sm text-muted-foreground">
            Rakım, gündüz: masadaki QR&apos;dan açılan menü
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="vitrin" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="vitrin" className="text-2xl font-semibold tracking-tight md:text-3xl">
            Aynı motor, ayrı mekânlar
          </h2>
          <p className="mt-3 max-w-[40rem] leading-relaxed text-muted-foreground">
            Menü, fiyat, seçenek ve müsaitlik kuralları ortak; görünüm her mekânın kendisine ait.
          </p>
          <ul className="mt-10 grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {SHOWCASE.map((entry) => (
              <li key={entry.image} className="flex flex-col">
                <div className="mx-auto w-full max-w-[17rem] overflow-hidden rounded-[1.75rem] border-[5px] border-foreground bg-foreground">
                  <Image
                    src={shot(entry.image)}
                    width={PHONE.width}
                    height={PHONE.height}
                    sizes="(min-width: 640px) 272px, 260px"
                    alt={entry.alt}
                    className="aspect-[390/640] w-full object-cover object-top"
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

      <section aria-labelledby="ornekler" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="ornekler" className="text-2xl font-semibold tracking-tight md:text-3xl">
            On dört mekân türü daha
          </h2>
          <p className="mt-3 max-w-[40rem] leading-relaxed text-muted-foreground">
            Balıkçı kiloyla satar, fırın çıkış saatini yazar, otel menüyü saate göre açar. Her biri
            canlı; hepsi kurgusal.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
            {SAMPLES.map((venue) => (
              <li key={venue.slug}>
                <a href={venue.href} className="group block">
                  <span className="block overflow-hidden rounded-2xl border-4 border-foreground bg-foreground">
                    <Image
                      src={shot(venue.slug)}
                      width={PHONE.width}
                      height={PHONE.height}
                      sizes="(min-width: 1024px) 206px, (min-width: 640px) 30vw, 45vw"
                      alt=""
                      className="aspect-[390/600] w-full object-cover object-top"
                    />
                  </span>
                  <h3 className="mt-3 font-semibold underline-offset-4 group-hover:underline">
                    {venue.name}
                  </h3>
                  <span className="mt-0.5 block text-sm font-medium">{venue.kind}</span>
                  <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                    {venue.text}
                  </span>
                </a>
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
