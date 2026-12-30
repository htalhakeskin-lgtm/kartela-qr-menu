# Kartela — Tek altyapı, her mekâna kendi QR menüsü

> **Canlı demo:** [kartela-platform.vercel.app](https://kartela-platform.vercel.app) · [Rakım](https://rakim-kahve.vercel.app) · [Kepçe](https://kepce-lokanta.vercel.app)
>
> **Diğer mekân türleri:** [Merdane Makarna](https://merdane-kartela.vercel.app) · [Hasat](https://hasat-kartela.vercel.app) · [Yosun Sushi](https://yosun-kartela.vercel.app) · [Perde](https://perde-kartela.vercel.app) · [Livar Balık](https://livar-kartela.vercel.app) · [Makam Meyhanesi](https://makam-kartela.vercel.app) · [Kıvılcım Ocakbaşı](https://kivilcim-kartela.vercel.app) · [İmbik](https://imbik-kartela.vercel.app) · [Peksimet Fırın](https://peksimet-kartela.vercel.app) · [Sahanda](https://sahanda-kartela.vercel.app) · [Duble Burger](https://duble-kartela.vercel.app) · [Şezlong](https://sezlong-kartela.vercel.app) · [Revak Otel](https://revak-kartela.vercel.app) · [Kökten](https://kokten-kartela.vercel.app) · **Panel:** [/panel](https://kartela-platform.vercel.app/panel) (giriş sayfasındaki demo hesap düğmeleri)
> Konsept / demo proje. Platform, mekânlar, kişiler ve fiyatlar kurgusaldır; site gösterim amaçlıdır.

## Özet

Kafe, restoran ve barlar için QR ile açılan, her mekânın kendi alan adında ve kendi temasıyla çalışan dijital menü platformu.

Tek bir Next.js uygulaması, alan adına bakarak hangi mekânın hangi temayla açılacağını seçer. Menü motoru (saat pencereleri, fiyat türleri, ürün kurucu, alerjenler, çeviri, müsaitlik) görünümden bağımsızdır; bir üçüncü dalga kahveci ile bir esnaf lokantası aynı altyapıdan bambaşka iki site gibi çıkar. İşletme her şeyi telefondan çalışan panelden yönetir.

## Problem → Çözüm

| Problem | Çözüm |
|---|---|
| Hazır QR menüler bütün mekânlarda aynı görünür; marka kaybolur | Tema sözleşmesi: hazır tema (renk ve yazı tipi "görünümleri") ya da mekâna özel tema; her tema kendi rota ağacında, kendi yazı tipleriyle |
| Kâğıt menü servis sırasında eskir: tükenen ürün, günün yemeği | Panelde tek dokunuşla "Tükendi" (gece 04.00'te kendiliğinden döner), günlük adet, günün menüsü |
| Mevzuat: fiyat etiketi, 14 alerjen, kapı önü fiyat listesi | Alerjen, bileşen ve enerji birinci sınıf alan; eksik bilgi panoda; kapı önü ve masa listeleri yayındaki ürünlerden üretilir; servis / kuver ücreti tanımlanamaz |
| Turist misafir menüyü okuyamaz | TR / EN / AR, sağdan sola düzen; çevirisi olmayan alan Türkçeye düşer; garsona gösterilecek sipariş mekânın dilinde |
| Bir mekân diğerinin verisini görmemeli | Kiracı yalıtımı üç katmanda: kapsamlı sorgu, bileşik yabancı anahtar, PostgreSQL satır düzeyi güvenlik |

## Öne çıkan özellikler

- **Alan adına göre mekân:** `rakim-kahve.vercel.app` ve `kepce-lokanta.vercel.app` aynı uygulama; derleme anında üretilen yeniden yazma kuralları, ara katman yok.
- **İmza etkileşimi (Rakım):** kahve özelleştirici tarif kartı gibi açılır; porsiyon, shot ve süt seçildikçe fiyat rakamı kayarak değişir, uyumsuz seçenekler kapanır.
- **Saate göre menü ve tema:** Rakım akşam "Gece defteri" takımına geçer; menü sırası açık olanlar önde.
- **Hazır temada iki fiyat sütunu (Kepçe):** tam / yarım porsiyon tezgâh camı gibi yan yana; günün tencereleri tepsi gibi kayarak gelir.
- **Çevrimdışı açılış:** son açılan menü, bağlantı yokken de açılır ("son güncelleme" notuyla).
- **Panel:** toplu fiyat (önizleme + geri alma), CSV / XLSX içe aktarma, masa QR kartları, şifreli ve masaya özel menüler, kaydetmeden önizleme, çerezsiz istatistik (ısı haritası, sonuçsuz aramalar).
- **Yeni mekân:** `pnpm mekan:yeni` ile hazır temada bir iş gününde yayında; deneme mekânı Kepçe ≈ 2 saatte açıldı.

## Teknik

**Teknolojiler:** Next.js 16 (App Router, Cache Components), React 19, TypeScript 6, Tailwind CSS 4, PostgreSQL 18 (Neon), Drizzle ORM, Zod 4, Better Auth (2FA), Vercel (Cron, Blob), Vitest, Playwright, Lighthouse CI.

**Mühendislik notları:**

- **Kiracı yalıtımı:** her kiracı sorgusu `withVenue()` işleminde `app_rw` rolüyle ve `app.venue_id` ayarıyla çalışır; 31 kiracı tablosunda RLS (ENABLE + FORCE) ve `(venue_id, id)` bileşik yabancı anahtar. Bir test takımı her yeni tabloyu kendiliğinden sızıntıya karşı dener.
- **Statik menü, istemcide zaman:** menü sayfaları önceden üretilir; saat, masa bağlamı ve seçimler tarayıcıda. Günün menüsü tarayıcıda seçildiği için sayfa ilk çizimde en kalabalık gün kadar yer ayırır (CLS 0,22 → 0).
- **Tema yalıtımı:** her tema kendi rota ağacında; bir mekânın paketi başka temanın kodunu ve yazı tipini taşımaz (e2e ile ölçülür). Hazır temanın yazı tipleri, görünüme ve sayfa diline göre ön yüklenen Türkçe alt kümeler (FCP 1,68 → 0,92 sn).
- **Demo içeriği yayında güncel:** içerik dosyası sürümlüdür; demo mekân sürüm yükselince yayında yeniden yazılır, canlı mekâna hiç dokunulmaz. Gün sonu işi demo mekânın günün menüsünü 14 güne tamamlar.

## Rakamlarla

| Ölçü | Değer | Kaynak |
|---|---|---|
| Otomatik test | 691 birim + entegrasyon (63 dosya, gerçek PostgreSQL) · uçtan uca takım her mekânı 6 genişlikte dener | Yerel ve CI çıktısı, 2026-12-30 |
| Lighthouse (mobil, 3 koşu ortancası) | Performans 0,92–0,97 · Erişilebilirlik 1,00 · İyi uygulamalar 1,00 · SEO: demo `noindex` dışında tam | 8 sayfa (platform, 3 mekân × menü + Keşfet), 2026-12-11 |
| Kiracı tabloları | 31 tablo, hepsi RLS altında | `src/server/db/tenant/tables` |
| Yeni mekân | Kepçe ≈ 2 saat (kodsuz yol ≈ 40 dk) | `docs/yeni-mekan.md`, 2026-12-10 |
| Tasarım | 16 mekânın 16 ayrı iskeleti; menü başına ilk yük JS 214–218 KB (bütçe 227) | `pnpm olcum:js`, 2026-12-30 |
| İçerik | 16 mekân (16 tür) · Kepçe 45 ürün × 3 dil · Rakım 29 ürün, 12 hikâye | Tohum çıktısı |
| Geliştirme | 55 dikey dilim, 64 PR, 26 migration, 6 ADR | Depo |

## Görseller

| Dosya | Başlık | Açıklama |
|---|---|---|
| `mockup/01-kapak.png` | Kartela | Platform vitrini masaüstünde; telefonda Duble Burger'in kendin yığ açılışı. |
| `mockup/02-rakim-uclu.png` | Rakım: menü, özelleştirici, akşam | Gündüz menüsü, kahve özelleştirici (fiyat seçimle değişir) ve akşamın "Gece defteri" takımı. |
| `mockup/03-uc-mekan.png` | Aynı motor, üç mekân | Plaj barının şemsiye haritası, ocakbaşının mangalı, balıkçının terazisi. |
| `mockup/04-on-alti-mekan.png` | On altı mekân, on altı tasarım | Makarnacı, balıkçı, sinema temalı lokanta, plaj barı, otel oda servisi… Her birinin yerleşimi ve imza etkileşimi ayrı, motor aynı. |
| `screenshot/01-rakim-menu-mobil.png` | Rakım hızlı menü | Çekirdekler yetiştikleri yüksekliğe göre bir kesitte; altında demleme verisi (gram, ml, sıcaklık, süre) tek satırda. |
| `screenshot/02-rakim-ozellestirici-mobil.png` | Kahve özelleştirici | Tarif kartı: porsiyon, shot, süt; toplam canlı. |
| `screenshot/03-rakim-kesfet-masaustu.png` | Keşfet | Kahvenin yolu: rakım, köken, demleme rehberi; hikâyeler ürünlere bağlı. |
| `screenshot/05-rakim-aksam-mobil.png` | Akşam takımı | Aynı menü, saate göre koyu "Gece defteri". |
| `screenshot/06-kepce-gunun-menusu-mobil.png` | Kepçe günün tenceresi | Gözlü çelik tepsi günün yemekleriyle dolar; tek dokunuşla Seçtiklerim'e eklenir. |
| `screenshot/07-kepce-gunun-menusu-ar-mobil.png` | Arapça | Aynı ekran sağdan sola; sütunlar ve oklar yön değiştirir. |
| `screenshot/09-panel-musaitlik-mobil.png` | Panel: müsaitlik | Servis sırasında tek dokunuş "Tükendi". |
| `screenshot/10-panel-toplu-fiyat-masaustu.png` | Toplu fiyat | Yüzde ve yuvarlama; uygulamadan önce her fiyatın eskisi ve yenisi. |
| `screenshot/11-qr-kartlari-masaustu.png` | QR kartları | Masa başına A6 kart, mekânın kendi görünümünde. |
| `screenshot/12-kapi-onu-listesi-masaustu.png` | Kapı önü fiyat listesi | Mevzuatın istediği liste, yayındaki ürünlerden. |
| `screenshot/13-panel-istatistik-masaustu.png` | İstatistik | Çerezsiz: gün-saat ısı haritası, QR'a göre okutma, en çok açılan ürünler. |
| `screenshot/15-platform-masaustu.png` | Platform tanıtımı | On altı mekânın canlı menüsü, vaka çalışması ve bir isteğin yolu. |

## LinkedIn

**Paylaşım metni:**

> Bir kahveci ile bir esnaf lokantası aynı QR menü altyapısını kullanabilir mi, hem de birbirine hiç benzemeden?
>
> Kartela'yı bunu denemek için yaptım: tek bir Next.js uygulaması, alan adına bakıp hangi mekânın hangi temayla açılacağını seçiyor. Üçüncü dalga kahveci Rakım kendi özel temasında; esnaf lokantası Kepçe hazır temanın "tezgâh camı" görünümünde, Türkçe, İngilizce ve Arapça.
>
> Neler var:
> – Kahve özelleştirici: seçtikçe fiyat canlı değişiyor, uyumsuz seçenekler kapanıyor
> – Saate göre menü ve akşam teması
> – Panelden tek dokunuşla "tükendi", günün menüsü, toplu fiyat ve geri alma
> – Masa QR kartları, kapı önü fiyat listesi, 14 alerjen (mevzuat birinci sınıf)
> – Çerezsiz istatistik ve çevrimdışı açılan menü
>
> En çok uğraştığım kısım kiracı yalıtımı: her sorgu mekânın kapsamında, 31 tablo PostgreSQL satır düzeyi güvenliği altında ve bir test takımı her yeni tabloyu sızıntıya karşı kendiliğinden deniyor.
>
> Sonuç: yeni bir mekân hazır temayla yaklaşık iki saatte yayında. 471 birim / entegrasyon ve 748 uçtan uca test, Lighthouse erişilebilirlik 100.
>
> Demo (kurgusal mekânlar): https://kartela-platform.vercel.app
>
> Claude Code ile geliştirildi; mimari ve kararlar bana ait.

**Hashtag önerileri:** #NextJS #TypeScript #PostgreSQL #WebGeliştirme #QRMenü #Erişilebilirlik

**Carousel sırası:** 01-kapak → 03-uc-mekan → 04-on-alti-mekan → 02-rakim-uclu → 09 panel müsaitlik → 10 toplu fiyat → 13 istatistik → 11 QR kartları

## Diğer metinler

- **Portfolyo kartı:** Çok mekânlı QR menü platformu: her mekân kendi alan adında, kendi temasıyla; tek altyapı, kiracı yalıtımı, telefon öncelikli panel.
- **CV satırı:** Kartela — çok kiracılı QR menü platformu (Next.js 16, PostgreSQL RLS, Drizzle, Better Auth); tema sözleşmesi, menü motoru, panel, 1.200+ otomatik test.
- **GitHub depo açıklaması:** Multi-tenant QR menu platform: one Next.js 16 app serves each venue on its own domain with its own theme. Headless menu engine (time windows, price types, option builder, allergens, RTL), PostgreSQL row level security, mobile-first admin panel. Demo with fictional venues.
- **Konular:** nextjs, typescript, postgresql, multi-tenant, row-level-security, drizzle-orm, qr-menu, i18n, rtl, playwright
