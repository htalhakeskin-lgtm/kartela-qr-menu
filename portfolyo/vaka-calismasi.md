# Vaka çalışması — Tek altyapı, N farklı deneyim

> Konsept / demo proje; mekânlar kurgusaldır. Ölçümler 2026-12-10…11.

## Soru

Bir QR menü altyapısı, birbirine hiç benzemeyen mekânlara (üçüncü dalga kahveci ile esnaf lokantası) kendi markalarını kaybettirmeden hizmet edebilir mi? Yeni bir mekân ne kadar sürede yayına çıkar?

## Yaklaşım

1. **Görünümsüz çekirdek.** Menü motoru (pencereler, fiyat türleri, ürün kurucu, alerjenler, çeviri ve düşme, müsaitlik, ilişkiler) hiçbir tema bileşeni içermez. Temalar çekirdekten görünüm modeli alır ve sözleşmedeki yuvaları doldurur.
2. **Tema başına rota ağacı.** Her tema (`tema-rakim/`, `tema-duble/`, `tema-sade/` …) ayrı kök düzendir. Alan adı, derleme anında üretilen yeniden yazma kurallarıyla doğru ağaca gider; ara katman çalışmaz. Böylece bir mekânın sayfası başka temanın kodunu ve yazı tipini taşımaz.
3. **İki tema türü.** Özel tema (kendi iskeleti, bileşenleri ve imza etkileşimi) ve hazır tema (Sade). On altı mekânın on beşi özel temada: burger kat kat kurulur, balık terazide tartılır, plajda şemsiye haritadan seçilir. İlk denemede on dört mekân hazır temanın renk değiştirmiş hâliydi ve hepsi aynı siteye benziyordu; fark ancak iskelet ve ilk dokunuş değişince ortaya çıktı. Hazır temanın mekâna özel ayarı serbest renk seçimi değil, temanın tanımladığı adlı görünümlerdir (Kepçe: `tezgah`); her görünüm kontrast testinden geçer.
4. **Kiracı yalıtımı.** Kapsamlı sorgu (`withVenue`), bileşik yabancı anahtar, satır düzeyi güvenlik; önbellek etiketleri mekân önekli.
5. **Statik menü.** Menü sayfaları önceden üretilir; saat, masa bağlamı ve seçimler tarayıcıda çözülür. Değişiklikte yalnızca o mekânın etiketi yenilenir.

## Bir isteğin yolu

`kepce-lokanta.vercel.app/` → yeniden yazma kuralı (alan adı → `tema-sade/kepce/tr`) → önceden üretilmiş sayfa (menü verisi `withVenue` kapsamında, `app_rw` rolü + `app.venue_id`, RLS) → tarayıcıda günün menüsü bugünün tarihine göre seçilir.

## Sonuçlar

| Ölçü | Sonuç |
|---|---|
| Yeni mekân (Kepçe, hazır tema) | ≈ 2 saat; bunun ~25 dakikası bir kerelik görünüm işi. Kodsuz yol (var olan görünüm) ≈ 40 dk |
| Paket yalıtımı | Başka temanın modülü ve yazı tipi: 0 bayt (e2e) |
| Lighthouse (mobil, ortanca) | Menü sayfaları 0,92–0,96 performans; erişilebilirlik ve iyi uygulamalar 1,00 |
| Kiracı tabloları | 31, hepsi RLS altında; sızıntı takımı her tabloyu dener |
| Test | 691 birim + entegrasyon; uçtan uca takım her mekânı mobil ve masaüstünde dener |

## Öğrenilenler

- Tek kök düzen birden çok mekâna hizmet ettiğinde `next/font` ön yüklemesi mekâna göre seçilemiyor; yazı tiplerini alt kümeyle kendimiz barındırıp görünüme ve dile göre `<link rel="preload">` yazmak FCP'yi 1,68 sn'den 0,92 sn'ye indirdi.
- Tarayıcıda seçilen içerik (günün menüsü) için ilk çizimde yer ayrılmazsa sayfa sonradan kayıyor (CLS 0,22); en kalabalık gün kadar yer tutucu ile 0.
- "Yalnız boş mekâna yaz" tohum kuralı panel düzenlemelerini korurken demo içeriğini de dondurdu; içerik sürümü, yalnız demo kipindeki mekânı yeniden yazarak iki ihtiyacı ayırdı.
