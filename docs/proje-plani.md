# Proje Planı — Kartela: Çok Mekânlı QR Menü Platformu

| Alan | Bilgi |
|---|---|
| Belge sürümü | v0.2 |
| Tarih | 2026-11-04 |
| Durum | Onaylandı (2026-11-04) · Kurulum (Faz 3) |
| Kapsam seviyesi | S4 ([§2](#2-kapsam-seviyesi)) |
| Hesap modeli | A — hesapsız ziyaretçi; çok rollü panel ([§8](#8-hesap-ve-yetki-modeli)) |
| Teknoloji varyantı | V1 + çok kiracılı sapmalar (ADR-0001…0005) ([§10](#10-teknoloji-ve-mimari-kararlar)) |
| Ortam | Demo (kurgusal içerik) |
| Yayın | `kartela-platform.vercel.app` (platform + panel; `kartela.vercel.app` başkasına ait, K-38), `rakim-kahve.vercel.app`, `kepce-lokanta.vercel.app` (ikisi de projeye bağlı, 2026-11-04); 14 örnek mekân `{ad}-kartela.vercel.app` (§20, 2026-12-30) |
| Kaynak kod | GitHub, açık depo (portfolyo) |
| Sistem sürümü | web-proje 1.2.0 |

> **Güncel durum:** Plan 2026-11-04'te onaylandı (konsept A "Demleme Defteri", Q-01…Q-05 kapandı, K-19…K-31). Faz 3 kurulumu yapılıyor; ardından Faz 1 dilimleri (D-01…D-22). Faz 1 sonunda Rakım yayına çıkınca durulur, Faz 2 kullanıcı onayıyla başlar (K-29).

---

## İçindekiler
1. Proje özeti ve hedefler · 2. Kapsam seviyesi · 3. Hedef kitle ve roller · 4. Araştırma özeti ve varsayımlar · 5. Özellik listesi · 6. Site haritası ve ekranlar · 7. Kullanıcı akışları · 8. Hesap ve yetki modeli · 9. Veri modeli ve iş kuralları · 10. Teknoloji ve mimari kararlar · 11. Tasarım yönü · 12. Yönetim paneli · 13. CRM ve süreç yapısı · 14. Yasal ve içerik gereklilikleri · 15. SEO planı · 16. Güvenlik, performans, erişilebilirlik hedefleri · 17. Entegrasyonlar · 18. Test planı ve kalite kapıları · 19. Demo verisi ve canlıya geçiş · 20. Yayın ve operasyon · 21. Portfolyo planı · 22. Kapsam dışı, riskler, açık sorular · 23. İlerleme ve karar günlüğü

---

## 1. Proje özeti ve hedefler

**Tek cümle:** Kafe, restoran ve bar gibi mekânlara, her biri kendi alan adında ve kendi temasıyla bağımsız bir site gibi görünen, QR ile açılan hızlı ve anlatımlı dijital menüyü tek kod tabanından sunan platform.

**Vizyon:** Ziyaretçi masadaki QR'ı okutur; bir buçuk saniye içinde menüyü görür, alerjisine göre süzer, kahvesini özelleştirip ne ödeyeceğini görür, seçtiklerini garsona gösterir, merak ederse Keşfet'te ürünün hikâyesini okur. İşletme fiyatı ve müsaitliği telefondan tek dokunuşla değiştirir; kapı önü listesi ve basılı menü aynı veriden çıkar. Platform yeni bir mekânı hazır temayla bir iş gününde yayına alır. Asıl çıktı **altyapıdır**: tema sözleşmesi, menü motoru, kiracı yalıtımı ve `pnpm mekan:yeni`.

| Hedef | Ölçüt | Hedef değer |
|---|---|---|
| Yeni mekân (hazır tema) | Sıfırdan yayına süre (deneme mekânında ölçülür) | ≤ 1 iş günü (8 saat; onay beklemesi hariç) |
| Yeni mekân (özel tema) | Sıfırdan yayına süre | 3–5 iş günü |
| Hız | QR'dan sonra ilk ürün adı + fiyatı (Lighthouse mobil, yavaş 4G benzetimi) | FCP ≤ 1,5 sn ve ilk ürün FCP'de görünür |
| Kalite | Lighthouse mobil, menü sayfaları (her mekân) | Performans ≥ 95, Erişilebilirlik ≥ 95, En iyi uygulamalar ≥ 95, SEO denetimleri tek tek (demo `noindex`) |
| Yalıtım | Mekânlar arası veri sızıntısı | Kiracı test takımında 0 sızıntı; her kiracı tablosu kapsanır |
| Paket | Mekân rotası başına uygulama JS payı (gzip) | ≤ 50 KB; başka temanın modülü 0 bayt |
| Dayanıklılık | Son açılan menü çevrimdışı | Uçak kipinde açılır, "son güncelleme" notuyla |

## 2. Kapsam seviyesi

| Kilit sinyal | Var mı | Kanıt |
|---|---|---|
| Çok kiracılı yapı (her müşterinin verisi ayrık) | Evet | Brif: "Her sorgu yalnızca kendi mekânının verisini görür"; alan adına göre kiracı |
| Filtreli, aranabilir katalog ≥ 20 kayıt | Evet | Mekân başına 40–60 ürün, diyet / alerjen / acılık / fiyat filtresi, anlık arama |
| Birden fazla personel rolü | Evet | Platform yöneticisi, sahip, yönetici, personel |
| Etkileşimli araçlardan ≥ 3 | Evet | Ürün kurucu, filtre, arama, Seçtiklerim, toplu fiyat |
| Online ödeme / sipariş | Hayır | Sabit karar: sipariş ve ödeme yok (P2'ye açık veri modeli) |

**Seviye:** S4 · **Gerekçe:** Çok kiracılı yapı S4'ün kilit sinyalidir; kiracı yalıtımı testleri, ADR zorunluluğu ve yönetici 2FA bu seviyeden gelir. · **Zaman kutusu:** ~18 odaklı gün, fazlara bölünmüş (Faz 3 kurulum 1 gün; Faz 1 ≈ 8 gün; Faz 2 ≈ 7 gün; kalite + yayın + portfolyo 2 gün) · **Efor bütçesi:** faz başına ≤ 70 puan → Faz 1: 66 puan, Faz 2: 57 puan (§5).

## 3. Hedef kitle ve kullanıcı rolleri

| Rol | Kim | Ne yapar | Başlıca cihaz |
|---|---|---|---|
| Ziyaretçi | Masadaki misafir; yerli ve yabancı | QR okutur, menüyü süzer, ürün kurar, Seçtiklerim'i garsona gösterir, Keşfet'i okur | Telefon, tek el, çoğu zaman loş ortam |
| Personel | Barista, garson, mutfak | Tükendi, günlük adet, fırından çıkış, günün menüsü | Telefon (vardiya sırasında) |
| Yönetici | Mekân müdürü | Ürün, kategori, seçenek, fiyat, hikâye, görsel, çeviri, QR ve baskılar, içe aktarma, istatistik | Masaüstü + telefon |
| Sahip | İşletme sahibi | Yöneticinin yaptıkları + mekân ayarları, ekip, toplu fiyat onayı | Masaüstü |
| Platform yöneticisi | Geliştirici (Talha Keskin) | Mekân oluşturur, alan adı bağlar, tema ve kip seçer, kullanıcı davet eder | Masaüstü |

## 4. Araştırma özeti ve varsayımlar

Ayrıntı: [arastirma.md](arastirma.md)

**Öne çıkan bulgular:**
- **Servis / kuver ücreti yasak.** 30.01.2026 tarihli, 33153 sayılı RG değişikliğiyle lokanta, kafe, restoran ve benzeri işletmeler servis, masa, kuver ya da benzeri adla ilave ücret alamaz ve menüde bu ücretlere yer veremez. Brifteki "servis ücreti gösterilir" maddesi bu yüzden "alınmaz notu + engelleme" olarak uyarlandı (K-11, Q-01).
- **Karekod menü yasal ama yetmez.** 11.10.2025 değişikliği (RG 33044): masada karekodlu liste yeterli; istenirse fiziki liste verilir; her giriş kapısında liste; bütün ürünler listede; Bakanlık sistemine fiyat aktarımı (usul ve esaslar henüz ilan edilmedi).
- **Bileşen ve kalori zorunlu oluyor.** 2026 kılavuz revizyonu: toplu tüketimde bileşen 31.12.2026, enerji 31.12.2027'ye kadar zorunlu (zincirler 01.07.2026). Brif "isteğe bağlı" diyordu; alanlar birinci sınıf oldu (K-12, Q-04).
- **Vercel Hobby görsel kotası hesap başınadır**, proje başına değil; mekân başına ayrı proje kotayı artırmaz. Proje başına 50 alan adı. Ticari kullanım yasak.
- **Rakiplerin hepsi tek şablon.** Fark: mekâna özgü tema, Keşfet anlatımı, canlı fiyatlı ürün kurucu, mevzuat baskıları, çevrimdışı açılış.
- **Görsel bulunabilirliği:** açık / gün ışıklı kahve serisi kolay bulunuyor (10 adayın 7'si tutarlı); koyu seride logo ve zemin dağınıklığı var.

**Varsayımlar:**

| No | Varsayım | Neden | Değişirse etkisi |
|---|---|---|---|
| VR-01 | Platform adı "Kartela" (çalışma adı) | Brifte yok; portfolyo anlatısı için ad gerekli | Yalnızca `platform_settings` ve tanıtım sayfası |
| VR-02 | Kahveci: "Rakım Kahve Kavurma", Moda / Kadıköy; TR + EN | Kurgusal; ad İstanbul'da çakışmıyor (arandı) | `content/mekanlar/rakim/` |
| VR-03 | Deneme mekânı: "Kepçe Esnaf Lokantası", Sirkeci; TR + EN + AR | Kahveciden yapısal olarak farklı (günün menüsü, yarım porsiyon, RTL); hazır temayı en çok zorlayan tür | Q-02; tür değişirse yalnızca D-39'un içeriği |
| VR-04 | Alan adları `*.vercel.app` | Demo; özel alan adı brifte yok | Q-05; özel alan adı eklemek panelden |
| VR-05 | Fiyatlar 2026 İstanbul üçüncü dalga aralığında (filtre 220–260 ₺, latte 240–290 ₺) | Gerçekçi demo | Tohum verisi |
| VR-06 | İşletme telefonu ve WhatsApp: geliştiricinin hattı `0542 311 58 88` | Sistem kuralı (IC-01) | — |
| VR-07 | Stok görsel Unsplash (gerekirse Pexels), CDN'den | Vercel kotası; seri tutarlılığı | Görsel kaydı |

## 5. Özellik listesi

**Zorunlu paketler (K4):**
- **Çekirdek** (katalog/01-cekirdek) uyarlanarak: Z-08 Hakkımızda → Keşfet; Z-09 İletişim → `/bilgi` (adres, saatler, harita bağlantısı, tıkla-ara; form yok); Z-10 SSS → `/bilgi` altında 4–6 soru; Z-14 mobil eylem çubuğu → menü alt çubuğu (Ara · Filtre · Seçtiklerim · Bilgi); Z-30 site ayarları → mekân ayarları (`venue_settings`) + `platform_settings`; Z-31 içerik → hikâyeler. **Uygulanmaz:** Z-13 teşekkür ekranı, Z-15 iletişim formu, Z-29 talep kutusu, Z-05 onay kayıtları (ziyaretçi formu ve kişisel veri yok; K-15).
- **Yerel işletme:** mekân başına `CafeOrCoffeeShop` / `Restaurant` JSON-LD + `hasMenu`.
- **≥ 2 dil:** alan bazında çeviri, `hreflang`, dil seçici, RTL.
- **Birden fazla personel:** rol / yetki matrisi, işlem geçmişi.
- **Katalog ≥ 20 kayıt:** adres çubuğuyla eşli filtre, boş sonuç durumu.
- **Dosya yükleme (panel medya):** magic byte ve boyut denetimi, `sharp` ile yeniden kodlama.
- **Demo:** `DEMO_MODE` yerine mekân kaydında `mode: demo | live` (K-06).

| Kod | Özellik | Etiket | D | İ | B | Y | G | Puan | Efor | Öncelik | Dilim | REQ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| QR-01 | Alan adına göre kiracı yönlendirme (üretim / yerel / önizleme / bilinmeyen) + tema rota iskeleti | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-01 | REQ-001 |
| QR-02 | Kiracı yalıtımı: kapsamlı erişim + bileşik FK + RLS + test takımı | X | 1 | 0 | 0 | 1 | 1 | 3 | M | P0 | D-02 | REQ-002 |
| QR-03 | Menüler ve zaman pencereleri (saat, gün, mevsim; gece yarısını aşan) | X | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-03, D-04 | REQ-003 |
| QR-04 | Fiyat türleri: tek, boy / varyant, yarım porsiyon, kg / 100 g, kadeh / şişe; KDV dahil | X-RST-01 | 1 | 1 | 1 | 1 | 1 | 5 | M | P0 | D-03 | REQ-004 |
| QR-05 | Ürün bilgisi: 14 alerjen, diyet, acılık, bileşen, enerji, gramaj, köken | X-RST-02 | 1 | 0 | 1 | 1 | 1 | 4 | S | P0 | D-03 | REQ-005 |
| QR-06 | Alan bazında çeviri, varsayılan dile düşme, RTL | X | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-03, D-10 | REQ-006 |
| QR-07 | Seçenek grupları, ürün kurucu, uyumluluk kuralları, canlı fiyat | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-05 | REQ-007 |
| QR-08 | Müsaitlik: tükendi, günlük adet, saatli çıkış, mevsim, günün menüsü | X-RST-01 | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-06, D-20 | REQ-008 |
| QR-09 | İlişkiler: eşleşme, öneri, set, sıralı tadım menüsü | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-06, D-25 | REQ-009 |
| QR-10 | Keşfet: ürün hikâyesi, şef notu, tedarikçi, bölümlü anlatım, zengin metin, galeri | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-07 | REQ-010 |
| QR-11 | Tema sözleşmesi + görünümsüz menü çekirdeği | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-08 | REQ-011 |
| QR-12 | Hızlı menü gezinme: yapışkan kategori, anlık arama, filtreler, alttan ürün paneli | X-RST-02 | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-09 | REQ-012 |
| QR-13 | Seçtiklerim (tarayıcıda) + "garsona göster" | X | 1 | 1 | 0 | 0 | 1 | 3 | S | P0 | D-08, D-10 | REQ-013 |
| QR-14 | Referans hazır tema "Sade" (3 hızlı + 2 Keşfet yerleşimi, RTL, koyu) | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-09, D-10 | REQ-014 |
| QR-15 | Mekân kabuğu: alan adı başına SEO, kip, yasal blok, bilgi, 404 | Z-16…19 | 1 | 0 | 1 | 1 | 1 | 4 | M | P0 | D-11 | REQ-015 |
| QR-16 | Statik üretim, etiketle yenileme, günlük cron, mekân başına bütçe ölçümü | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-12 | REQ-016 |
| QR-17 | Çevrimdışı açılış (mekân kapsamlı PWA) | X-RST-03 | 1 | 0 | 0 | 0 | 1 | 2 | M | P0 ¹ | D-13 | REQ-017 |
| QR-18 | Rakım özel teması | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-14, D-15 | REQ-018 |
| QR-19 | İmza: kahve özelleştirici (seçtikçe fiyat değişir) | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-16 | REQ-019 |
| QR-20 | İmza: saate göre menü + çekirdek kartları + demleme rehberi ve köken | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-17 | REQ-020 |
| QR-21 | Panel temeli (giriş, 2FA, roller, işlem geçmişi) + platform yöneticisi (mekân, alan adı, tema, kip) | A-01, A-02, A-03 | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-18, D-19 | REQ-021 |
| QR-22 | Panel müsaitlik: tek dokunuş tükendi, günlük adet, fırından çıkış, günün menüsü | A-17 türevi | 1 | 1 | 1 | 0 | 1 | 4 | M | P0 | D-20 | REQ-022 |
| QR-23 | `pnpm mekan:yeni` + `docs/yeni-mekan.md` + mekân test matrisi | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P0 | D-21, D-22 | REQ-023 |
| QR-24 | Panel içerik yönetimi: menü, bölüm, ürün, seçenek ve kurallar | A-14 | 1 | 1 | 1 | 0 | 1 | 4 | M | P1 | D-23…D-26 | REQ-024 |
| QR-25 | Hikâyeler + medya kütüphanesi (yükleme, türevler, odak noktası) | A-13 | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-27, D-28 | REQ-025 |
| QR-26 | Çeviri yönetimi (eksik alanlar, dil ekle, RTL önizleme) | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-29 | REQ-026 |
| QR-27 | Toplu fiyat (yüzde / tutar, kategori, yuvarlama) + fiyat geçmişi + geri alma | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-30 | REQ-027 |
| QR-28 | Bağlamlar (masa, oda, şezlong, bölge) + QR üretici + temalı QR kartları | X-RST-03 | 1 | 1 | 1 | 0 | 1 | 4 | M | P1 | D-31 | REQ-028 |
| QR-29 | Kapı önü fiyat listesi + talep hâlinde verilecek basılı masa listesi (aynı veriden) | X-RST-17 | 1 | 1 | 0 | 1 | 1 | 4 | M | P0 | D-32 | REQ-029 |
| QR-30 | İçe aktarma: CSV / Excel, önizleme, satır hata raporu | A-15 | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-33 | REQ-030 |
| QR-31 | Çerezsiz istatistik: masa ve saate göre okutma, en çok bakılan ürün, dil, sonuçsuz arama | A-06, A-07 | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-34, D-35 | REQ-031 |
| QR-32 | Önizleme: kaydetmeden telefonda görünüm | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-36 | REQ-032 |
| QR-33 | Özel durumlar: şifreli gizli bölüm, bağlama göre menü / tema, saate göre tema değerleri | X | 1 | 0 | 0 | 0 | 1 | 2 | M | P1 | D-37 | REQ-033 |
| QR-34 | Platform tanıtım sayfası ("tek altyapı, N deneyim") + bilinmeyen alan adı | X | 1 | 1 | 0 | 0 | 1 | 3 | M | P1 | D-38 | REQ-034 |
| QR-35 | Deneme mekânı: hazır temayla sıfırdan yayına 1 iş günü (kabul testi) | X | 1 | 1 | 0 | 0 | 0 | 2 | L ² | P0 ³ | D-39 | REQ-035 |
| QR-36 | Bakanlık fiyat sistemine aktarım | X | 0 | 1 | 0 | 1 | 1 | 3 | M | P2 ⁴ | — | — |
| QR-37 | Garson çağır / masadan sipariş | X-RST "fark yaratan" | 1 | 1 | 1 | 0 | 0 | 3 | L | P2 | — | — |

¹ Brifin "Hız hedefleri" altında açıkça istenen madde; puanı düşük olsa da P0 (K-04). ² Zaman kutulu kabul testi; iki M parçası (D-39a, D-39b). ³ Brifin kabul ölçütü. ⁴ Y = 1 ama yükümlülük usul ve esasların ilanıyla doğar; ilan bulunamadı (2026-11-04). Veri modeli dışa aktarmaya hazır.

**Fark yaratan özellikler (bütçenin ~%20'si):** QR-19 canlı fiyatlı kahve özelleştirici (sipariş olmadan "ne ödeyeceğim" sorusunu cevaplar), QR-10 Keşfet (rakiplerde yok, kavurucu sitelerinin anlatımını masaya getirir), QR-13 "garsona göster" (dil bilmeyen misafir için büyük yazılı liste), QR-17 çevrimdışı açılış, QR-29 mevzuat baskılarının otomatik üretimi, QR-31 sonuçsuz arama raporu (menüde eksik olanı gösterir). Toplam ≈ 24 puan / 123.

**Efor özeti:** Faz 1: 22 dilim × M = **66 puan** (tamamı P0) · Faz 2: 16 dilim × M + D-39 (6) = **57 puan** (P0: D-32, D-39; diğerleri P1) · Toplam **123 puan**; S4 bütçesi faz başına ≤ 70 ✓. Faz 3 kurulum çekirdeği bütçe dışı (~8 puan, Levha kalibrasyonu).

### 5.1 Gereksinimler

| No | Gereksinim | Kabul kriterleri | Kurallar | Ekran |
|---|---|---|---|---|
| REQ-001 | Mekân alan adına göre çözülür | `rakim.localhost:3020` Rakım'ı, `ornek.localhost:3020` fikstür mekânı (Sade) açar; `?mekan=rakim` önizlemede çerez yazar ve parametresiz adrese döner, `?mekan=platform` çerezi siler; `/m/rakim/` yol önekiyle açılır ve `noindex`; bilinmeyen alan adı 404; `/tema-rakim/...` dışarıdan 404; mekân alan adında `/api/*` ve `/_next/*` yeniden yazılmaz (K-39) | BR-KRC-004 | SCR-001, SCR-051 |
| REQ-002 | Mekânlar arası sızıntı yok | Kiracı test takımı her kiracı tablosunda okuma / yazma / silme sızıntısını sınar; RLS'siz kiracı tablosu testi düşürür; başka mekânın kaydına eylem `notFound` | BR-KRC-001…003 | — |
| REQ-003 | Menüler zaman penceresine göre öne çıkar | 08:00–12:00 "Sabah" menüsü sabah ilk sırada; pencere dışı menü "12:00'de başlar" notuyla soluk; 22:00–02:00 penceresi gece yarısını doğru aşar; mevsim dışı ürün işaretli | BR-MNU-001, -002, BR-MST-004 | SCR-001 |
| REQ-004 | Fiyat türleri doğru gösterilir | Boy / varyant listesi, "Yarım · 140 ₺", "100 g · 240 ₺", "Kadeh / Şişe"; her fiyat `1.234,56 ₺` biçiminde; "Fiyatlara KDV dahildir" her dilde | BR-FYT-001, -002 | SCR-001, SCR-003 |
| REQ-005 | Ürün bilgisi eksiksiz | 14 alerjen sabit kümesi ve "eser miktarda içerebilir"; diyet; acılık 0–3; bileşen ve enerji ürün panelinde (enerji menü satırlarında **görünmez**, K-24); eksik bileşen / enerji panelde raporlanır; demo verisinde bütün ürünlerde dolu | BR-YSL-005 | SCR-003, SCR-106 |
| REQ-006 | Çeviri düşer, RTL döner | EN'de çevirisi olmayan açıklama TR gösterilir ve `lang="tr"` taşır; AR'de `dir="rtl"`, kategori çubuğu ve alt panel ters yönde, rakamlar okunur | BR-MNU-003 | Tümü |
| REQ-007 | Ürün kurucu kurallara uyar | Zorunlu grup seçilmeden "Seçtiklerime ekle" pasif ve nedeni yazılı; en çok sınırında ek seçim engellenir; uyumsuz seçenek nedeniyle pasif; fiyat her seçimde anında değişir | BR-SCN-001…003 | SCR-003 |
| REQ-008 | Müsaitlik görünür | Tükendi ürün sonda ve işaretli; günlük adet bitince tükendi; fırın ürününde "Sıradaki çıkış 15:00"; günün menüsü yalnızca bugünün ürünleri; tükendi 04:00'te düşer | BR-MST-001…005 | SCR-001 |
| REQ-009 | İlişkiler gösterilir | Ürün panelinde "Yanına" eşleşmeleri ve öneriler; set ürünü bileşenleriyle; tadım menüsü sıralı duraklarla | BR-ILS-001 | SCR-003, SCR-002 |
| REQ-010 | Keşfet akar | Aynı menünün blog gibi akan görünümü: büyük görsel, hikâye, şef notu, tedarikçi, duraklar; ürün kartına bağlı; galeri | — | SCR-002 |
| REQ-011 | Temalar sözleşmeye uyar | `satisfies ThemeModule` derlenir; konformans takımı (uç durum fikstürü) her temada geçer; tema başka temanın modülünü içe aktaramaz | BR-TMA-001, -002 | — |
| REQ-012 | Hızlı menü tek elle kullanılır | Kategori çubuğu yapışkan ve etkin bölümü izler; arama 50 ms içinde süzer (`tr-TR`: "ısırgan" ↔ "ISIRGAN"); filtreler adres çubuğunda; ürün detayı alttan panelde, geri tuşuyla kapanır; alt çubuk başparmak bölgesinde | — | SCR-001, SCR-003 |
| REQ-013 | Seçtiklerim garsona gösterilir | Ekle / çıkar / adet; özelleştirmeyle birlikte saklanır; tarayıcı kapanınca kalır, 24 saatte temizlenir; "Garsona göster" büyük yazılı tam ekran, TR karşılıklarıyla; "Bu bir sipariş değildir" notu | BR-SEC-001 | SCR-004 |
| REQ-014 | Sade hazır tema | Bütün yuvalar; hızlı menü liste / kart / ızgara; Keşfet akış / dergi; koyu mod; RTL; fotoğrafsız ürün görünümü; `/stil` | BR-TMA-002 | SCR-001…009 |
| REQ-015 | Mekân sitesi bağımsız | Her mekânın canonical'ı ve `metadataBase`'i kendi alan adı; kendi `robots.txt`, `sitemap.xml`, manifest, favicon, OG görseli, JSON-LD; mekânlar arası bağlantı yok; demo kipte `noindex` + şerit | BR-YSL-002 | SCR-001…008 |
| REQ-016 | Menü statik, değişiklik anında | Menü sayfaları derlemede üretilir; panelde tükendi → aynı mekânın sayfası sonraki istekte güncel, diğer mekânınki yenilenmez; mekân başına JS ölçümü CI'da | BR-KRC-005 | — |
| REQ-017 | Çevrimdışı açılış | Bir kez açılan menü uçak kipinde açılır; "Çevrimdışı · son güncelleme" notu; panel önbelleğe alınmaz; servis çalışanı kapsamı mekânın kökü | — | SCR-009 |
| REQ-018 | Rakım teması konsepte uyar | Plan §11 token'ları; GK maddeleri 1440 / 390'da işaretli; akşam token takımı 19:00'dan sonra ve koyu tercihte | — | SCR-001…008 |
| REQ-019 | Kahve özelleştirici | Boy, süt, shot, şurup (en çok 2), sıcaklık, kafeinsiz; fiyat rakamı seçimle kayar; tarif özeti ("Çift shot · yulaf · 12 oz") Seçtiklerim'e aynen gider | BR-SCN-001…003 | SCR-003 |
| REQ-020 | Saate göre menü ve çekirdekler | Sabah / gün / akşam menüsü saatle öne gelir, başlıkta etkin menü ve bitiş saati; çekirdek kartı köken, bölge, rakım, işleme, tadım notu, demleme önerisi, 250 g fiyatı; Keşfet'te demleme rehberi (V60, Chemex, AeroPress) ve köken hikâyeleri | BR-MNU-001 | SCR-001, SCR-002, SCR-003 |
| REQ-021 | Panel güvenli ve rollü | E-posta + parola; platform yöneticisi ve sahip için 2FA (canlı kipte zorunlu); rol matrisi (§8) testli; her yazma işlem geçmişinde; platform yöneticisi mekân oluşturur, alan adı bağlar, tema ve kip seçer | BR-YTK-001…003 | SCR-100…102, SCR-130…132 |
| REQ-022 | Personel telefondan tek dokunuş | Müsaitlik ekranı 360 px'te; ürün satırında tükendi anahtarı (44 px), günlük adet ±; işlem ≤ 1 sn içinde menüye yansır (etiket yenileme) | BR-MST-001…005 | SCR-108, SCR-109 |
| REQ-023 | Yeni mekân komutu | `pnpm mekan:yeni {ad} --tema {sade|yeni} --diller tr,en` tema ve içerik klasörünü, mekân ve alan adı kaydını, test listelerini, `/stil`'i üretir; `docs/yeni-mekan.md` Vercel alan adı adımlarını içerir; mekân matrisi (duman, ekran görüntüsü karşılaştırması, Lighthouse, görsel kalite) yeni mekânı kendiliğinden kapsar | — | — |
| REQ-024 | Panel içerik yönetimi | Menü (pencereler), bölüm (sürükle-bırak ve klavyeyle sıralama), ürün (fiyat türleri, bilgi, görsel, ilişkiler), seçenek grupları ve kurallar; eşzamanlı düzenlemede çakışma uyarısı | BR-SCN-*, BR-FYT-* | SCR-103…107 |
| REQ-025 | Hikâyeler ve medya | Markdown zengin metin + önizleme; galeri; medya yükleme (≤ 10 MB, JPEG / PNG / WebP / AVIF, magic byte), 640 / 960 / 1280 / 1920 / 2560 türevleri, odak noktası, alt metin (dil başına) | BR-MDY-001 | SCR-110, SCR-111 |
| REQ-026 | Çeviri yönetimi | Dil başına eksik alan listesi; satır içi düzenleme; dil eklemek / kaldırmak; AR için RTL önizleme | BR-MNU-003 | SCR-112 |
| REQ-027 | Toplu fiyat | Kategori seçimi, yüzde ya da tutar, yuvarlama kuralı; uygulamadan önce eski → yeni önizleme; tek işlemle uygula; geçmişte grup olarak görünür; geri alma (arada değişen satır atlanır ve raporlanır) | BR-FYT-003, -004 | SCR-113 |
| REQ-028 | Bağlam ve QR | Masa / oda / şezlong / bölge kodları; QR üretici (SVG); mekânın temasında yazdırılabilir A6 kartlar; bağlama göre menü ve token | BR-BGL-001 | SCR-114 |
| REQ-029 | Mevzuat baskıları | Kapı önü listesi (A4 / A3) ve masa listesi (A5) aynı veriden; yayındaki bütün ürünler (gizli bölüm dahil), KDV notu, alerjen ve enerji (masa listesinde), tarih; tarayıcıdan PDF | BR-YSL-003 | SCR-010, SCR-011 |
| REQ-030 | İçe aktarma | CSV / XLSX şablonu indirilir; yükleme → satır satır doğrulama (aynı Zod şeması) → önizleme → uygula; hatalı satırlar raporlanır, hiçbiri uygulanmaz ya da yalnızca geçerliler (seçimli) | BR-AKT-001 | SCR-115 |
| REQ-031 | Çerezsiz istatistik | Okutma (bağlam × saat), en çok açılan ürünler, dil dağılımı, sonuçsuz aramalar; çerez yok, IP saklanmaz; 10 haftalık tohum geçmişi | BR-IST-001 | SCR-116, SCR-102 |
| REQ-032 | Önizleme | Ürün düzenlerken kaydetmeden 390 px telefon çerçevesinde mekân temasıyla ürün kartı ve paneli | — | SCR-120 |
| REQ-033 | Özel durumlar | Şifreli bölüm (sunucuda doğrulama, hız sınırı, oturumluk); bağlama özgü menü ve token; gün dilimi token'ları (Rakım'da akşam) | BR-GZL-001, BR-BGL-001 | SCR-006 |
| REQ-034 | Platform tanıtımı | Platform alan adının kökünde vaka çalışması özeti, mekân vitrinleri (ekran görüntüsü), mimari şema | — | SCR-050 |
| REQ-035 | Deneme mekânı 1 günde | D-39 başlangıç ve bitiş zamanı kayıtlı; adım süreleri `docs/yeni-mekan.md` tablosuna yazılır; yayında, matris yeşil, görsel inceleme kapalı | — | — |

## 6. Site haritası ve ekran listesi

**Mekân sitesi** (her mekânın kendi alan adında; dil öneki: TR yok, diğerleri `/en`, `/ar` …):

| No | Ekran | URL | Şablon | Erişim | İndeks | Öncelik |
|---|---|---|---|---|---|---|
| SCR-001 | Hızlı menü | `/menu`; ana sayfası olmayan mekânda `/` da (K-68) | Menü | Herkes | Evet (canlı) | P0 |
| SCR-002 | Keşfet | `/kesfet` | Akış | Herkes | Evet | P0 |
| SCR-003 | Ürün detayı (alttan panel; doğrudan adresle tam sayfa) | `/urun/{urun}` | Detay | Herkes | Evet | P0 |
| SCR-004 | Seçtiklerim + garsona göster | panel (adres: `#sectiklerim`) | Katman | Herkes | — | P0 |
| SCR-005 | Bilgi (saatler, adres, harita bağlantısı, Wi-Fi, SSS, yasal notlar) | `/bilgi` | Metin | Herkes | Evet | P0 |
| SCR-006 | Gizli bölüm kapısı | `/gizli/{bolum}` | Form | Herkes | Hayır | P1 |
| SCR-007 | Stil karosu | `/stil` | Karo | Demo / önizleme | Hayır | P0 |
| SCR-008 | 404 (mekân dilinde) | — | Hata | Herkes | Hayır | P0 |
| SCR-009 | Çevrimdışı | `/cevrimdisi` | Durum | Herkes | Hayır | P0 |
| SCR-010 | Kapı önü fiyat listesi (yazdırma) | `/yazdir/kapi` | Baskı | Herkes (bağlantısız) | Hayır | P0 |
| SCR-011 | Masa listesi (yazdırma) | `/yazdir/masa` | Baskı | Herkes (bağlantısız) | Hayır | P0 |
| SCR-020 | İşletme ana sayfası (K-68) | `/` (`home: true` olan mekân) | Tanıtım | Herkes | Evet (canlı) | P1 |
| SCR-012 | QR kartları (yazdırma) | `/yazdir/qr` | Baskı | Yönetici oturumu (platform alan adından imzalı bağlantı) | Hayır | P1 |

**Platform alan adı:**

| No | Ekran | URL | Şablon | Erişim | İndeks | Öncelik |
|---|---|---|---|---|---|---|
| SCR-050 | Platform tanıtımı / vaka çalışması | `/` | Vitrin | Herkes | Evet | P1 |
| SCR-051 | Bilinmeyen alan adı / mekân yok | — | Hata | Herkes | Hayır | P0 |
| SCR-100 | Panel giriş | `/panel/giris` | Form | Herkes | Hayır | P0 |
| SCR-101 | 2FA doğrulama | `/panel/giris/dogrula` | Form | Oturum | Hayır | P0 |
| SCR-102 | Mekân pano (bugün: tükenenler, okutma, sonuçsuz aramalar) + mekân seçici | `/panel/{mekan}` | Pano | Üye | Hayır | P0 |
| SCR-103 | Menüler ve zaman pencereleri | `/panel/{mekan}/menuler` | Liste + form | Yönetici | Hayır | P1 |
| SCR-104 | Bölümler (sıralama) | `/panel/{mekan}/menuler/{menu}` | Sıralı liste | Yönetici | Hayır | P1 |
| SCR-105 | Ürünler | `/panel/{mekan}/urunler` | Liste | Yönetici | Hayır | P1 |
| SCR-106 | Ürün düzenle (sekmeler: genel, fiyatlar, bilgi, seçenekler, ilişkiler, görsel, çeviri) | `/panel/{mekan}/urunler/{urun}` | Detay | Yönetici | Hayır | P1 |
| SCR-107 | Seçenek grupları ve kurallar | `/panel/{mekan}/secenekler` | Liste + detay | Yönetici | Hayır | P1 |
| SCR-108 | Müsaitlik (telefon öncelikli) | `/panel/{mekan}/musaitlik` | Hızlı liste | Personel | Hayır | P0 |
| SCR-109 | Günün menüsü | `/panel/{mekan}/gunun-menusu` | Tarih + seçim | Personel | Hayır | P0 |
| SCR-110 | Hikâyeler | `/panel/{mekan}/hikayeler` | Liste + düzenleyici | Yönetici | Hayır | P1 |
| SCR-111 | Medya | `/panel/{mekan}/medya` | Izgara | Yönetici | Hayır | P1 |
| SCR-112 | Çeviriler | `/panel/{mekan}/ceviriler` | Eksik listesi | Yönetici | Hayır | P1 |
| SCR-113 | Toplu fiyat + fiyat geçmişi | `/panel/{mekan}/fiyatlar` | Sihirbaz + liste | Yönetici | Hayır | P1 |
| SCR-114 | Bağlamlar, QR ve baskılar | `/panel/{mekan}/qr` | Liste + baskı | Yönetici | Hayır | P1 |
| SCR-115 | İçe aktarma | `/panel/{mekan}/ice-aktar` | Sihirbaz | Yönetici | Hayır | P1 |
| SCR-116 | İstatistik | `/panel/{mekan}/istatistik` | Rapor | Yönetici | Hayır | P1 |
| SCR-117 | Mekân ayarları (bilgi, saatler, diller, yasal notlar) | `/panel/{mekan}/ayarlar` | Form | Sahip | Hayır | P0 |
| SCR-118 | Ekip | `/panel/{mekan}/ekip` | Liste | Sahip | Hayır | P0 |
| SCR-119 | İşlem geçmişi | `/panel/{mekan}/gecmis` | Zaman çizelgesi | Sahip | Hayır | P0 |
| SCR-120 | Önizleme (telefon çerçevesi) | ürün düzenleme içinde | Katman | Yönetici | Hayır | P1 |
| SCR-121 | Hesabım (iki adımlı doğrulama, parola, roller) | `/panel/hesap` | Form | Oturum | Hayır | P0 |
| SCR-130 | Platform: mekânlar | `/panel/platform/mekanlar` | Liste | Platform yön. | Hayır | P0 |
| SCR-131 | Platform: mekân oluştur / alan adı / tema / kip | `/panel/platform/mekanlar/{mekan}` | Form | Platform yön. | Hayır | P0 |
| SCR-132 | Platform: kullanıcılar | `/panel/platform/kullanicilar` | Liste | Platform yön. | Hayır | P0 |

**Sabit öğeler (mekân sitesi):** üst çubuk (mekân kelime işareti · etkin menü ve bitiş saati · dil · görünüm geçişi Hızlı / Keşfet), yapışkan kategori çubuğu, alt eylem çubuğu (Ara · Filtre · Seçtiklerim (n) · Bilgi), demo şeridi (yalnızca demo kip), alt bilgi (yasal notlar, demo notu, "Created by Talha Keskin").

**Ana sayfa kurgusu:** mekân sitesinin ana sayfası menünün kendisidir: [§11.5](#115-ekran-ekran-sahne-sahne).

## 7. Kullanıcı akışları

**UC-01 QR'dan menüye** · Aktör: Ziyaretçi · Kurallar: BR-BGL-001, BR-MNU-001
1. Masa 12'deki QR'ı okutur (`https://rakim-kahve.vercel.app/?b=M12`).
2. Statik menü CDN'den gelir; ön boyama betiği gün dilimini ve etkin menüyü işaretler.
3. İlk ekranda: "Masa 12 · Sabah menüsü 12:00'ye kadar", öne çıkan ürün (tam genişlik fotoğraf), ardından ürün satırları.
- Alternatif: kod bilinmiyor → bağlam yok sayılır, menü normal açılır. Çevrimdışı ve önceden açılmış → önbellekten, "Çevrimdışı" notuyla.
- Kabul: ilk ürün adı ve fiyatı FCP'de; LCP ≤ 2,0 sn (yavaş 4G benzetimi).

**UC-02 Kahveyi kur, garsona göster** · Aktör: Ziyaretçi · Kurallar: BR-SCN-001…003, BR-SEC-001
1. "Latte"ye dokunur; alttan panel açılır.
2. Boy 12 oz, yulaf sütü (+25 ₺), çift shot (+35 ₺) seçer; fiyat her seçimde kayarak güncellenir.
3. "Seçtiklerime ekle" → alt çubukta sayaç 1.
4. Seçtiklerim → "Garsona göster": büyük yazı, Türkçe karşılıklar, toplam (bilgi amaçlı).
- Alternatif: soğuk demlemeye sıcak süt → seçenek pasif, "Soğuk demlemeyle sıcak süt seçilemez".
- Kabul: tarif özeti ve fiyat Seçtiklerim'de aynen; sayfa yenilense de liste kalır.

**UC-03 Alerjiye göre süz ve ara** · Aktör: Ziyaretçi
1. Filtre → "Glüten içermesin", "Vegan" → menü süzülür, adres `?filtre=gluten-yok,vegan`.
2. Arama "yulaf" → eşleşen ürünler; sonuç yoksa boş durum ve "filtreleri temizle".
- Kabul: süzme ≤ 50 ms; sonuçsuz arama istatistiğe düşer (kişisel veri olmadan).

**UC-04 Keşfet'e geç** · Aktör: Ziyaretçi
1. Üst çubukta "Keşfet" → köken hikâyeleri ve demleme rehberi akışı; kartlardan ürüne geçiş.
2. Ertesi gün aynı QR → doğrudan Keşfet açılır (çerez koşullu yeniden yazma kuralı, ek gidiş-dönüş yok; ADR-0002 v2).

**UC-05 Personel "tükendi" işaretler** · Aktör: Personel · Kurallar: BR-MST-001
1. Telefonda panel → Müsaitlik → "Panama Geisha" satırında anahtar.
2. Eylem → `updateTag("menu:rakim")` → işlem geçmişi.
3. Misafirin sonraki açılışında ürün tükendi.
- Kabul: Kepçe'nin önbelleği yenilenmez; 04:00'te işaret kendiliğinden düşer.

**UC-06 Toplu zam ve geri alma** · Aktör: Yönetici · Kurallar: BR-FYT-003, -004
1. Fiyatlar → "Espresso bazlı" + "Filtre" → %8, "5 ₺'ye yukarı yuvarla".
2. Önizleme: 18 satır eski → yeni; uygula.
3. Hata fark edilir → geçmişte grup → "Geri al"; arada elle değişen 1 satır atlanır ve raporlanır.

**UC-07 Yeni mekân** · Aktör: Platform yöneticisi
1. `pnpm mekan:yeni kepce --tema sade --diller tr,en,ar` → klasörler, kayıtlar, testler.
2. İçerik ve görsel; tema yapılandırması; `/stil` incelemesi.
3. Panel → Platform → Kepçe → alan adı `kepce-lokanta.vercel.app` → Vercel API + yeniden yayın → "yayında".
- Kabul: REQ-035 süresi.

**UC-08 Baskılar** · Aktör: Yönetici
1. QR ve baskılar → masa kartları (12 masa, A6, temalı) → yazdır.
2. Kapı önü listesi (A4) ve masa listesi (A5) → tarayıcıdan PDF.
- Kabul: listede yayındaki bütün ürünler, tarih, "Fiyatlara KDV dahildir", "Servis ücreti alınmaz".

## 8. Hesap ve yetki modeli

**Model:** A · **Gerekçe:** Ziyaretçi işlem yapmaz; Seçtiklerim tarayıcıda yeter (karar mantığı §4, araştırma §7). Masadan sipariş (P2) gelince B'ye geçilir.

| Konu | Karar |
|---|---|
| Ziyaretçi kimlik doğrulaması | Yok |
| Panel girişi | Better Auth, e-posta + parola (15 karakter, sızıntı denetimi), veritabanı oturumu; yalnızca platform alan adında (mekân alan adlarında çerez yok) |
| 2FA | Platform yöneticisi ve sahip için canlı kipte zorunlu (TOTP); demo hesapları muaf (`PLATFORM_DEMO`) |
| Davet | Sahip, mekâna e-postayla davet eder (demo'da demo kutusu) |
| Seçtiklerim / görünüm | Tarayıcıda (`localStorage` / çerez) |

| İşlem | Personel | Yönetici | Sahip | Platform yön. |
|---|---|---|---|---|
| Tükendi, günlük adet, fırından çıkış, günün menüsü | ✔ | ✔ | ✔ | ✔ |
| Menü, bölüm, ürün, seçenek, hikâye, medya, çeviri | — | ✔ | ✔ | ✔ |
| Fiyat düzenleme, toplu fiyat, geri alma | — | ✔ | ✔ | ✔ |
| Bağlam, QR, baskılar, içe aktarma | — | ✔ | ✔ | ✔ |
| İstatistik | — | ✔ | ✔ | ✔ |
| Mekân ayarları (bilgi, saatler, diller, yasal notlar) | — | — | ✔ | ✔ |
| Ekip (davet, rol, çıkarma), işlem geçmişi | — | — | ✔ | ✔ |
| Mekân oluşturma, alan adı, tema, kip | — | — | — | ✔ |

## 9. Veri modeli ve iş kuralları

**Modül kısaltmaları:** `KRC` kiracı · `MNU` menü · `FYT` fiyat · `SCN` seçenek · `MST` müsaitlik · `ILS` ilişki · `SEC` Seçtiklerim · `YSL` yasal · `TMA` tema · `YTK` yetki · `BGL` bağlam · `GZL` gizli bölüm · `MDY` medya · `AKT` içe aktarma · `IST` istatistik.

**Kurallar:** Her kiracı tablosunda `venue_id uuid not null`; birincil anahtar UUIDv7; ilişkiler `(venue_id, id)` bileşik yabancı anahtarla; RLS açık ([ADR-0004](adr/0004-kiraci-yalitimi.md)). Çevrilebilir alanlar `jsonb` (`{ "tr": "…", "en": "…" }`, `tr` zorunlu). Para `*_minor integer` (kuruş). Zaman UTC.

| Tablo | Amaç | Önemli alanlar |
|---|---|---|
| `platform_settings` | Platform adı, tanıtım metinleri (tek satır) | `name`, `seo`, `version` |
| `users`, `sessions`, `accounts`, `verifications`, `two_factors` | Better Auth | `platform_role` (`admin` / null) |
| `venues` | Mekân kaydı | `slug`, `name`, `kind` (kafe, restoran, bar, otel…), `mode` (`demo` / `live`), `theme_id`, `theme_config jsonb`, `default_locale`, `locales[]`, `timezone`, `status` |
| `venue_domains` | Alan adları | `host` (benzersiz), `is_primary`, `status` (bekliyor / yayında / hata), `verified_at` |
| `venue_members` | Mekân üyelikleri | `user_id`, `role` (`owner` / `manager` / `staff`) |
| `venue_settings` | Mekân bilgileri (1:1, sürümlü) | `company`, `contact`, `hours`, `social`, `seo`, `legal` (`allergenStatement`, `extraCharges[]`, `alcoholPairings`), `features` (`waiterCall`, `ordering`: P2 anahtarları) |
| `menus` | Menü (kahvaltı, gün boyu, akşam, günün menüsü, tadım, gizli) | `slug`, `name`, `kind`, `schedule jsonb` (gün, saat pencereleri, tarih / mevsim aralığı), `outside_window` (`dim` / `hide`), `access` (`public` / `password` + `password_hash`), `contexts[]`, `sort` |
| `menu_sections` | Bölüm / kategori (iç içe en çok 2) | `menu_id`, `parent_id`, `name`, `description`, `layout_hint`, `sort` |
| `section_items` | Bölüm ↔ ürün (bir ürün birden çok bölümde) | `section_id`, `item_id`, `sort`, `featured` |
| `items` | Ürün | `slug`, `kind` (`dish` / `drink` / `bean` / `set` / `tasting`), `name`, `description`, `ingredients`, `allergens[]`, `may_contain[]`, `diets[]`, `spice_level` 0–3, `energy_kcal`, `nutrition jsonb`, `portion_g`, `volume_ml`, `origin`, `attributes jsonb` (türe göre Zod: çekirdek için köken, bölge, rakım, işleme, tadım notları, kavurma, demleme), `alcohol` (`brand`, `abv`), `image_id`, `status`, `version` |
| `item_prices` | Fiyat satırları | `item_id`, `label`, `unit` (`portion` / `half` / `per_100g` / `per_kg` / `glass` / `bottle` / `piece` / `size`), `amount_minor`, `is_default`, `sort` |
| `option_groups`, `options` | Seçenek grupları | `name`, `min_select`, `max_select`, `required`; seçenekte `price_delta_minor`, `allergens[]`, `diets_removed[]`, `is_default`, `available` |
| `item_option_groups` | Ürün ↔ grup | `item_id`, `group_id`, `sort`, `min_override`, `max_override`, `applies_to_price_ids[]` |
| `option_rules` | Uyumluluk | `item_id?`, `when_option_id`, `effect` (`excludes` / `requires`), `target_option_id` / `target_group_id`, `message` |
| `item_availability` | Müsaitlik | `item_id`, `sold_out_until`, `daily_limit`, `remaining`, `remaining_on date`, `release_times time[]`, `season jsonb` (ay aralıkları), `days[]` |
| `daily_menu_entries` | Günün menüsü | `menu_id`, `on_date`, `item_id`, `sort` |
| `item_relations` | Eşleşme / öneri | `from_item_id`, `to_item_id`, `kind` (`pairing` / `suggestion`), `note` |
| `set_components`, `tasting_courses` | Set ve sıralı tadım | set: `component_item_id`, `qty`; tadım: `course_no`, `title`, `item_id?`, `description` |
| `stories`, `story_items` | Keşfet | `kind` (`item_story` / `chef_note` / `supplier` / `chapter` / `guide`), `collection`, `chapter_no`, `title`, `body_md`, `cover_id`, `gallery_ids[]`; ürün bağları |
| `media_assets` | Görsel kaydı | `source` (`unsplash` / `pexels` / `upload`), `url`, `width`, `height`, `photographer`, `source_page`, `license`, `alt`, `focal_x`, `focal_y`, `dominant_color`, `variants jsonb` |
| `contexts` | Bağlam | `code` (QR'daki kısa kod), `kind` (`table` / `room` / `sunbed` / `zone`), `label`, `zone`, `menu_ids[]`, `token_variant` |
| `price_batches`, `price_changes` | Toplu fiyat ve geçmiş | grup: `rule jsonb`, `applied_by`, `applied_at`, `reverted_at`; satır: `item_price_id`, `old_minor`, `new_minor` |
| `import_jobs` | İçe aktarma | `file_name`, `rows jsonb` (doğrulama sonucu), `status`, `applied_at` |
| `stat_scans_hourly`, `stat_item_views_daily`, `stat_locales_daily`, `stat_search_misses_daily` | Çerezsiz sayaçlar | yalnızca toplamlar: (`venue_id`, tarih, saat, `context_code`, `count`) vb. |
| `audit_logs`, `action_rate_limits`, `demo_outbox` | İskelet tabloları (mekân kolonlu) | `venue_id?` |

```mermaid
erDiagram
  venues ||--o{ venue_domains : "alan adı"
  venues ||--o{ venue_members : "ekip"
  venues ||--|| venue_settings : "ayarlar"
  venues ||--o{ menus : ""
  menus ||--o{ menu_sections : ""
  menu_sections ||--o{ section_items : ""
  items ||--o{ section_items : ""
  items ||--o{ item_prices : ""
  items ||--o{ item_option_groups : ""
  option_groups ||--o{ item_option_groups : ""
  option_groups ||--o{ options : ""
  options ||--o{ option_rules : ""
  items ||--o| item_availability : ""
  items ||--o{ item_relations : ""
  stories ||--o{ story_items : ""
  items ||--o{ story_items : ""
  venues ||--o{ contexts : "masa / oda"
  item_prices ||--o{ price_changes : ""
  price_batches ||--o{ price_changes : ""
```

| No | Kural | Tür | Test |
|---|---|---|---|
| BR-KRC-001 | Kiracı tablosundaki satır yalnızca kendi mekânı kapsamında görünür (RLS) | Kısıt | `tenant/rls.test.ts` (tablo listesi şemadan) |
| BR-KRC-002 | İlişki yalnızca aynı mekân içinde kurulabilir (bileşik FK) | Kısıt | `tenant/cross-venue-fk.test.ts` |
| BR-KRC-003 | Panel kullanıcısı yalnızca üyesi olduğu mekâna erişir; başka mekânın kaydı `notFound` | Yetki | her eylem için `*.authz.test.ts` |
| BR-KRC-004 | Bilinmeyen alan adı 404; `/tema-*` iç yolları dışarıdan 404; bir alan adı yalnızca bir mekâna bağlanır | Kısıt | `tenant/rewrites.test.ts`, `tenant/registry.test.ts`, e2e `tenant.spec.ts` |
| BR-KRC-005 | Önbellek etiketi mekân önekli; bir mekânın güncellemesi diğerinin sayfasını yenilemez | Kısıt | `tenant/cache-tags.test.ts` |
| BR-MNU-001 | Menü penceresi `Europe/Istanbul` saatine göre; gece yarısını aşan pencere desteklenir | Hesaplama | `domain/schedule.test.ts` (it.each; 23:59, 00:00, DST yok) |
| BR-MNU-002 | Pencere dışı menü `dim` ise soluk + "HH:MM'de başlar", `hide` ise gizli | Varsayılan | `schedule.test.ts` |
| BR-MNU-003 | Çevirisi olmayan alan varsayılan dile düşer ve `lang` ile işaretlenir | Hesaplama | `i18n/fallback.test.ts` |
| BR-FYT-001 | Tutar kuruş tamsayı; gösterim KDV dahil | Kısıt | `money.test.ts` |
| BR-FYT-002 | Birimli fiyat birimiyle yazılır ("100 g · 240 ₺"); kg ve 100 g aynı üründe birlikte olmaz | Kısıt | `price-format.test.ts` |
| BR-FYT-003 | Toplu güncelleme: yüzde ya da tutar, kategori kapsamı, yuvarlama (yukarı 1 / 5 / 10 ₺, "9 ile biter"); sonuç ≥ 0 | Hesaplama | `domain/bulk-price.test.ts` |
| BR-FYT-004 | Geri alma yalnızca hâlâ grubun yazdığı değerde olan satırlara uygulanır; diğerleri atlanır ve raporlanır | Kısıt | `bulk-price.integration.test.ts` |
| BR-SCN-001 | Zorunlu grupta en az `min`, her grupta en çok `max` seçim | Kısıt | `domain/configurator.test.ts` |
| BR-SCN-002 | Fiyat = seçilen fiyat satırı + seçenek farkları (negatif fark izinli; toplam ≥ 0) | Hesaplama | `configurator.test.ts` |
| BR-SCN-003 | Uyumluluk: "A seçiliyse B seçilemez / C gerekir"; ihlal eden seçenek pasif, nedeni gösterilir | Kısıt | `configurator.test.ts` |
| BR-MST-001 | Tükendi işareti `sold_out_until` (varsayılan bugün 04:00 sonrası) dolunca düşer; "süresiz" seçeneği var | Tetikleyici | `availability.test.ts` |
| BR-MST-002 | Günlük adet 0'a inince tükendi; ertesi gün `daily_limit`'e döner | Tetikleyici | `availability.test.ts` |
| BR-MST-003 | Saatli çıkışta sıradaki çıkış saati gösterilir; gün bittiyse "yarın 07:00" | Hesaplama | `availability.test.ts` |
| BR-MST-004 | Mevsim dışı ürün: `dim` ise "Mevsiminde: Eylül–Mart", `hide` ise gizli | Varsayılan | `availability.test.ts` |
| BR-MST-005 | Günün menüsü yalnızca o tarihin kayıtlarını gösterir; kayıt yoksa bölüm boş durumda | Kısıt | `daily-menu.test.ts` |
| BR-ILS-001 | İlişki kendine olamaz; aynı çift aynı türde tekrar edemez | Kısıt | `relations.test.ts` |
| BR-SEC-001 | Seçtiklerim mekân anahtarlı; 24 saatten eski liste temizlenir; ürün kaldırıldıysa "artık menüde yok" | Varsayılan | `picks.test.ts` |
| BR-YSL-001 | Yeme-içme mekânında `service` / `cover` / `table` türünde ek ücret tanımlanamaz; diğer ek ücret türleri tanımlanabilir. "Servis, masa ya da kuver ücreti alınmaz" notu yasal blokta, `/bilgi`'de ve basılı listelerde durur; menüye ayrı şerit olarak eklenmez (GK-16, K-21). Otel oda servisi o mekân açılırken ayrıca araştırılır (RG 33153) | Kısıt | `legal.test.ts` |
| BR-YSL-002 | Her menü sayfasında, her dilde: "Fiyatlara KDV dahildir", "Basılı fiyat listesini isteyebilirsiniz", alerjen beyanı | Kısıt | e2e `legal-notes.spec.ts` |
| BR-YSL-003 | Kapı önü ve masa listesi yayındaki bütün ürünleri içerir (gizli bölüm ve tükenenler dahil) | Kısıt | `print-list.test.ts` |
| BR-YSL-004 | Alkollü ürün yalnızca fiyat listesi satırıdır: marka, hacim, derece, fiyat. Görsel, açıklama, eşleşme, öneri, öne çıkarma ve hikâye bağlantısı içerik doğrulamasında reddedilir; alkol listeleyen mekânda 18 yaş notu (K-65) | Kısıt | `alcohol.test.ts`, e2e `ornek-mekanlar.spec.ts` |
| BR-YSL-005 | Bileşen ve enerji eksik ürünler panelde raporlanır; yayında alan boşsa "bilgi için personele sorun" | Varsayılan | `completeness.test.ts` |
| BR-TMA-001 | Tema yalnızca kendi rota ağacında yüklenir; başka temanın modülü pakete girmez | Kısıt | ESLint sınırı + `bundle-isolation.spec.ts` |
| BR-TMA-002 | Tema konformans fikstüründen geçmeden mekâna bağlanamaz | Kısıt | `tests/tema/*` |
| BR-YTK-001 | Rol matrisi §8 | Yetki | `permissions.test.ts` + eylem testleri |
| BR-YTK-002 | Platform yöneticisi ve sahip için canlı kipte 2FA zorunlu | Yetki | `auth.integration.test.ts` |
| BR-YTK-003 | Son sahip mekândan çıkarılamaz | Kısıt | `members.test.ts` |
| BR-BGL-001 | Bağlam kodu yalnızca kayıtlıysa uygulanır; bilinmeyen kod yok sayılır | Kısıt | `context.test.ts` |
| BR-GZL-001 | Gizli bölüm şifresi sunucuda doğrulanır; 10 dk'da 5 deneme; içerik statik HTML'de yok | Yetki | `secret.integration.test.ts` + e2e HTML denetimi |
| BR-MDY-001 | Yükleme: ≤ 10 MB, JPEG / PNG / WebP / AVIF (magic byte), `sharp` ile yeniden kodlama, EXIF silme | Kısıt | `upload.test.ts` |
| BR-AKT-001 | İçe aktarma satırları içerik şemasıyla doğrulanır; hatalı satırla "tümü ya da hiçbiri" varsayılan | Kısıt | `import.test.ts` |
| BR-IST-001 | İstatistik kişisel veri tutmaz: çerez yok, IP saklanmaz (yalnızca hız sınırı için tuzlu karma, pencere süresince; K-57) | Kısıt | `stats.test.ts` |

**Parametreler:**

| No | Parametre | Varsayılan | Nerede |
|---|---|---|---|
| P-01 | Gün sonu (tükendi düşme, günlük adet sıfırlama, cron) | 04:00 `Europe/Istanbul` | `config/limits.ts` |
| P-02 | Gizli bölüm deneme sınırı | 10 dk'da 5 | `config/limits.ts` |
| P-03 | Seçtiklerim saklama süresi | 24 saat | `config/limits.ts` |
| P-04 | İstatistik saklama | 13 ay; daha eskisi gece işinde silinir (K-58) | `config/limits.ts` |
| P-05 | Servis çalışanı görsel önbelleği | 60 görsel / mekân | `sw.js` üretici |
| P-06 | Toplu fiyat varsayılan yuvarlama | 5 ₺'ye yukarı | `config/limits.ts` (K-53; mekân başına gerekirse `venue_settings`) |
| P-07 | Arama en az karakter | 2 | `config/limits.ts` |
| P-08 | Medya yükleme sınırı | 10 MB | `config/limits.ts` |
| P-09 | Panel girişi deneme sınırı | IP başına 15 dk'da 20, hesap başına 15 dk'da 8; ikinci adım IP başına 15 dk'da 10 (kalıcı kilit yok, 11 §4) | `config/limits.ts` |
| P-10 | Panel e-posta bağlantıları ve sınırları | Parola sıfırlama bağlantısı 30 dk, davet 7 gün; sıfırlama isteği IP başına 15 dk'da 10, adres başına 15 dk'da 3; davet kabulü IP başına 15 dk'da 10 | `config/limits.ts` |
| P-11 | QR kartı baskı bağlantısının geçerliliği | 60 dk | `config/limits.ts` |
| P-12 | İçe aktarma dosyası: boyut / satır / listelenen geçmiş iş | 1 MB / 500 ürün / 10 | `config/limits.ts` |

## 10. Teknoloji ve mimari kararlar

**Varyant:** V1 · Yığın: [docs/standartlar/01-teknoloji-yigini.md](standartlar/01-teknoloji-yigini.md) · ADR'ler: [`docs/adr/`](adr/)

| ADR | Karar |
|---|---|
| [ADR-0001](adr/0001-tek-uygulama-alan-adina-gore-kiraci.md) | Tek Next.js uygulaması, tek Vercel projesi, alan adına göre kiracı (B: monorepo + mekân başına proje reddedildi) |
| [ADR-0002](adr/0002-kiraci-cozumleme-ve-alan-adi-haritasi.md) | Sürüm 2 (K-39): alan adı koşullu `next.config` `beforeFiles` yeniden yazma kuralları, derleme anında mekân kaydından; `proxy.ts` yalnız panelde; görünüm hatırlama çerez koşullu kuralla |
| [ADR-0003](adr/0003-tema-sozlesmesi-ve-rota-alt-agaci.md) | Tema = rota alt ağacı + kök düzen; `ThemeModule` sözleşmesi; görünümsüz çekirdek |
| [ADR-0004](adr/0004-kiraci-yalitimi.md) | Kapsamlı erişim + bileşik FK + RLS; kiracı test takımı |
| [ADR-0005](adr/0005-statik-menu-istemcide-zaman-ve-baglam.md) | Statik menü; zaman, bağlam, kişisel durum istemcide; el yazımı servis çalışanı |
| [ADR-0006](adr/0006-menu-sayfalari-lighthouse-esigi.md) | Menü sayfaları: performans < 0,90 hata, < 0,95 uyarı; FCP ≤ 1,5 sn hata; ortanca koşu (K-40) |

| Konu | Karar | Gerekçe |
|---|---|---|
| Klasör yapısı | `src/platform/` (çekirdek: `menu/`, `theme/`, `routes/`, `i18n/`, `tenant/`), `src/themes/{id}/`, `src/app/tema-{id}/[mekan]/[dil]/` (üretilir), `src/app/(platform)/` (tanıtım + panel), `content/mekanlar/{ad}/` (mekan.ts, menu.ts, hikayeler/*.md, gorseller.ts), `scripts/mekan/` | ADR-0003; içerik koddan ayrı |
| Cache Components | Açık | Menü statik, etiketle yenileme; panel dinamik |
| Çok dil | **next-intl yok** (K-08): içerik çevirisi veride (`jsonb`), arayüz metinleri `src/platform/i18n/{dil}.ts` tipli sözlük; istemci bileşenine metin prop olarak iner | Paket bütçesi; arayüz metni az, içerik veride |
| Hareket | Mekân sayfalarında Motion yok (K-09): CSS geçişleri + View Transitions API (alttan panel, görünüm geçişi); yalnızca `transform` / `opacity` | ≤ 50 KB uygulama payı |
| Görsel | Stok: Unsplash / Pexels CDN özel loader; yüklenen: Vercel Blob + yüklemede `sharp` türevleri (640…2560) | Vercel görsel kotası hesap başına; hiç kullanılmaz |
| Zengin metin | Markdown → `react-markdown` + `remark-gfm` yalnızca sunucu bileşeninde (ham HTML kapalı, `dangerouslySetInnerHTML` yok); panelde Markdown + önizleme (WYSIWYG yok) (K-34) | Sunucuda kalır, istemci paketi yok; temizleyici kütüphane gerekmez |
| QR | `qrcode` (SVG, sunucu) | Küçük, bağımlılıksız |
| PDF | Yazdırma CSS'li HTML sayfaları (A4 / A5 / A6); tarayıcıdan "PDF olarak kaydet" (K-10) | Sunucuda başsız tarayıcı Vercel'de yok; tema token'ları baskıda da geçerli |
| İçe aktarma | `papaparse` (CSV), `read-excel-file` (XLSX), yalnızca sunucu | Hafif; şemayla doğrulama |
| Grafik (istatistik) | El yazımı SVG çubuk / ısı haritası (dataviz yönergesi) | Grafik kütüphanesi panel bütçesini yer |
| Alan adı yönetimi | Vercel REST API (alan adı ekle / doğrula) + Deploy Hook; anahtar yoksa panel elle adım listesi gösterir | ADR-0002 |
| Zamanlanmış iş | Vercel Cron günde bir (04:00): etiket yenileme, günlük adet sıfırlama, istatistik toplama | Hobby: günde bir |
| Ortam bayrakları | `DEMO_MODE` yerine `venues.mode`; platform işlemleri için `PLATFORM_DEMO` (db:reset, demo panel girişi) (K-06) | Brif |
| Önbellek etiketleri | `menu:{mekan}`, `venue:{mekan}`, `stories:{mekan}`, `stats:{mekan}`, `platform` | ADR-0004 |
| CSP | Mekân sayfaları statik CSP (`script-src 'self' 'unsafe-inline'`); ön boyama betiği bu kapsamda, özet eklenmez (K-33); panel nonce'lu CSP | ADR-0005 |

## 11. Tasarım yönü

Bu bölüm önerilen konsepte (**A. Demleme Defteri**, Rakım) göre doldurulmuştur. Kullanıcı B'yi seçerse §11.1–11.7 B ile yeniden yazılır. Sade (hazır tema) ve panel §11.8'dedir. Deneme mekânının konsepti D-39a'da iki öneriyle sunulur.

### 11.1 Konsept

| Konu | Karar |
|---|---|
| Konsept adı | **Demleme Defteri** |
| Tanım | Zemin gün ışığı alan kırık beyaz kâğıt, metin grafit; ekran barda açık duran bir demleme defteri gibi okunur. Tek vurgu kavurma turuncusu yalnızca canlı fiyatta, etkin saatte ve seçili çipte; rakım, oran, sıcaklık ve gram tablo rakamlı monospace ile veri gibi dizilir. Fotoğraflar açık taş / beyaz zeminde yandan pencere ışığıyla, keskin gölgeli tepeden çekimler; hareket kısa ve ölçülü, fiyat değişince yalnızca rakam kayar. |
| Seçilmeyen alternatif | **Kehribar Gece** (koyu zemin, krem, kehribar; düşük anahtarlı fotoğraf). Seçilmedi: sektörün "dark moody kahve" stok görünümüne yakın; ilk taramada seri tutarsız (10 adayın 5'i logolu); gündüz çalışan bir kahvecide okunurluğu akşam kipine bırakmak daha doğru. Akşam kipi A'nın içinde token takımı olarak var. |
| Olmayacaklar | 1. Kara tahta, el yazısı font, ahşap doku, kraft kâğıt (sektör klişesi). 2. Kahve çekirdeği deseni, fincan ikonu dizisi, buhar süsü. 3. Kahverengi tek ton palet; ikinci vurgu rengi. 4. Her bölümü kart içine koymak; renk kodlu kategori. 5. "Dark moody" düşük anahtarlı stok fotoğrafı (seriye aykırı). 6. Degrade, cam efekti, parıltı. 7. Kalp latte art'ı birden fazla görselde. |
| Referans panosu | La Cabra (açık zeminde tek başına ürün fotoğrafı) · Onyx Coffee Lab (kahve başına veri satırları) · Coffee Collective (köken ↔ ürün bağı) · Tim Wendelboe (az renk, net hiyerarşi) · Kurasu Kyoto (adım adım demleme dizisi) · Blue Bottle (tek ışıklı seri) · Kronotrop (Türkçe terminoloji) · Caravan (köken / işleme / tadım veri satırı) |
| İmza öğesi | **Tarif kartı biçiminde kahve özelleştirici:** seçimler defter satırları gibi dizilir ("Shot · çift · +35 ₺"), altta monospace toplam rakamı kayarak değişir; özet satırı ("12 oz · yulaf · çift shot") Seçtiklerim'e aynen gider. İkincil imza: üst çubukta etkin menü ve bitiş saati ("Sabah · 12:00'ye kadar") ve çekirdek kartında rakım çizgisi (köken bölgesinin rakımı yatay ölçek üzerinde). |
| Metin tonu | Bilgili ama kibirsiz; kısa cümleler; teknik terim Türkçesiyle ("demleme", "oran 1:16", "yıkanmış işleme"); "siz" hitabı; abartı yok |

### 11.2 Renk

| Token | Kullanım | Değer | Kontrast (hesaplanan, D-14'te ölçülür) |
|---|---|---|---|
| `--background` | Kâğıt zemin | `#F3F1EC` | — |
| `--surface` | Ürün paneli, alt panel | `#FBFAF7` | — |
| `--surface-muted` | Bölüm başlığı bandı, çip zemini | `#E9E5DD` | — |
| `--foreground` | Gövde, ürün adı | `#1F1D1A` | 14,8:1 (kâğıtta) |
| `--muted-foreground` | Açıklama, birim, saat | `#5E5A54` | 6,1:1 |
| `--border` | İnce çizgi (defter satırı) | `#DAD5CC` | dekoratif |
| `--primary` / `--primary-foreground` | Birincil düğme (mürekkep) | `#1F1D1A` / `#F3F1EC` | 14,8:1 |
| `--accent` | Canlı fiyat, etkin saat, seçili çip (≤ %10) | `#B4441B` (kavurma turuncusu) | 4,9:1 (kâğıtta) |
| `--sold-out` | Tükendi etiketi ve üstü çizili fiyat | `#6B665E` + "Tükendi" metni | 5,05:1 |
| `--focus` | Odak halkası | `#1F1D1A` 2 px + 2 px kâğıt boşluk | ≥ 3:1 |

Kontrast değerleri WCAG göreli parlaklık formülüyle hesaplandı (2026-11-04); D-14'te `/stil` üzerinde axe ve kontrast testiyle doğrulanır. Vurgu `#B4441B`, `--surface-muted` üzerinde 4,42:1 kalır: seçili çip vurgu **zemin** + kâğıt metin (4,92:1) olarak çizilir, vurgu renkli metin bu zemine konmaz.

**Akşam takımı ("Gece defteri", K-19).** Açık temanın tersine çevrilmesi değildir; ayrı bir sahne olarak tasarlandı: bar lambasının altında açık duran defter. Zemin sıcak kâğıdın karşılığı olan soğuk bir gece mürekkebidir (grafit-lacivert). Metin lamba ışığı almış kâğıt rengindedir; vurgu, koyu zeminde ölçülerek seçilmiş açık bir köz turuncusudur. 19:00–06:00 arası (`daypart.aksam` / `gece`) ve `prefers-color-scheme: dark` tercihinde uygulanır.

| Token | Kullanım | Değer | Kontrast (hesaplanan) |
|---|---|---|---|
| `--background` | Gece mürekkebi zemin | `#161A1D` | — |
| `--surface` | Ürün paneli, alt panel | `#1E2327` | — |
| `--surface-muted` | Bölüm bandı, çip zemini | `#252B30` | — |
| `--foreground` | Gövde, ürün adı (lamba ışığında kâğıt) | `#ECE6DA` | 14,09:1 zemin · 12,75:1 yüzey · 11,52:1 soluk yüzey |
| `--muted-foreground` | Açıklama, birim, saat | `#B3AC9F` | 7,77:1 zemin · 7,03:1 yüzey · 6,35:1 soluk yüzey |
| `--border` | Defter satırı çizgisi | `#2C3236` | dekoratif |
| `--primary` / `--primary-foreground` | Birincil düğme | `#ECE6DA` / `#161A1D` | 14,09:1 |
| `--accent` | Köz turuncusu: canlı fiyat, etkin saat (≤ %10) | `#E8955F` | 7,42:1 zemin · 6,71:1 yüzey · 6,06:1 soluk yüzey |
| `--accent-foreground` | Vurgu zeminli çipte metin | `#161A1D` | 7,42:1 |
| `--sold-out` | Tükendi | `--muted-foreground` + "Tükendi" metni | 7,77:1 |
| `--focus` | Odak halkası | `#ECE6DA` 2 px | ≥ 3:1 |

Fotoğraflar akşam takımında değiştirilmez; yalnızca görsel kenarında 1 px `--border` çerçeve ve parlak beyaz zeminli görsellerde `filter` kullanılmaz (renk sadakati).

### 11.3 Tipografi

| Konu | Karar |
|---|---|
| Başlık / gövde | **Schibsted Grotesk** (değişken, 400–700, `latin` + `latin-ext`) · veri / fiyat: **IBM Plex Mono** 500 (`latin` + `latin-ext`, tablo rakamları). Toplam 4 dosya (bütçe ≤ 4). Türkçe karakter testi (ğ ş ı İ ç ö ü) D-14'te `/stil`'de |
| Ölçek (px) | 12 / 13 / 14 / 16 / 18 / 22 / 28 / 36 / 48 / 64 |
| Menü | Ürün adı 18 / 600 · açıklama 15 / 400 (`muted`) · fiyat 16 Plex Mono 500 · bölüm başlığı 22 / 700 · etiket 12 / 600, harf aralığı +0,06 em |
| Keşfet başlığı | Mobil 36 px · masaüstü 64 px (GK-08) |
| Üst başlık | 12 px Plex Mono, büyük harf yalnızca CSS ile ve yalnızca `lang="en"` kısa etiketlerde (D-027); Türkçe etiketler küçük harf + harf aralığı |
| Vurgu aracı | Yalnızca renk (kavurma turuncusu), yalnızca canlı fiyatta ve etkin menü çipinde; italik yok |

### 11.4 Yerleşim

| Konu | Karar |
|---|---|
| Izgara | Mobil 4 kolon, 16 px kenar; masaüstü (menü) iki sütun: solda yapışkan kategori dizini (240 px), sağda içerik (en çok 720 px); Keşfet 12 kolon, en çok 1200 px |
| İçerik genişlikleri | Metin 640 px · menü 720 px · tam genişlik (Keşfet görselleri) |
| Bölüm aralığı | Mobil 40 px · masaüstü 64 px; ürün satırları arası 1 px `--border` çizgi (defter satırı), kart yok |
| Yarıçap / gölge | Küçük 4 px · görsel 6 px · alt panel 16 px (üst köşeler) · çip 999 px; gölge yalnızca alt panelde (`0 -8px 24px rgb(31 29 26 / .08)`) |
| Koyu / açık denge | Gündüz bütünüyle açık; 19:00 sonrası ve koyu tercihte bütünüyle koyu (bölüm bazlı koyu yok) |
| Tek elle kullanım | Birincil eylemler alt %40'ta: alt çubuk (56 px), alt panel düğmeleri; kategori çubuğu üstte ama yatay kaydırmalı ve büyük dokunma hedefli (44 px) |

### 11.5 Ekran ekran sahne sahne

**Hızlı menü (SCR-001), telefon 390 × 844, ilk ekran:**

| # | Bölüm | Düzen | İçerik | Görsel | Efekt |
|---|---|---|---|---|---|
| 1 | Üst çubuk (56 px) | Kelime işareti solda · etkin menü ortada · dil + Hızlı / Keşfet sağda | "Rakım" · "Sabah · 12:00'ye kadar" · TR / EN | — | Yok |
| 2 | Kategori çubuğu (48 px, yapışkan) | Yatay çipler | Sabah tabakları · Filtre · Espresso · Soğuk · Fırından · Çekirdekler | — | Etkin çip altında 2 px vurgu çizgisi kayar |
| 3 | Öne çıkan ürün (GK-01 uyarlaması, K-05) | Tam genişlik 4:3 fotoğraf + altında ad, kısa not, fiyat | "Günün filtresi · Etiyopya Guji, V60" | `hero-filtre` (tam genişlik, ≥ 2400 px) | Yok (LCP öğesi) |
| 4 | Ürün satırları | Liste: solda ad + açıklama + veri (Plex Mono), sağda 72 px kare küçük görsel; satır arası çizgi | 4–5 satır ilk ekranda | kart görselleri (1:1) | Dokununca alttan panel |
| 5 | Alt çubuk (56 px, sabit) | 4 eşit hedef | Ara · Filtre · Seçtiklerim (n) · Bilgi | — | Sayaç değişince rakam kayar |

**Hızlı menü, devamı:** bölüm başlığı (22 / 700) + satırlar; "Çekirdekler" bölümünde satır yerine çekirdek kartı (köken bayrağı yok; bölge adı, rakım çizgisi, tadım notları çip olarak); sonda yasal blok (KDV dahil, servis ücreti alınmaz, alerjen beyanı, basılı liste notu) ve alt bilgi.

**Ürün paneli (SCR-003):** üstte 16:10 fotoğraf (yoksa tema yedeği: kâğıt zeminde ürün adının ilk harfi değil, ürünün "veri kartı": tür, köken, ölçü monospace ile) → ad, açıklama → fiyat satırları ya da özelleştirici (tarif kartı) → ürün bilgisi (alerjen, bileşen, enerji, köken) → "Yanına" eşleşmeler → yapışkan alt düğme "Seçtiklerime ekle · 285 ₺".

**Keşfet (SCR-002):**

| # | Bölüm | Düzen | İçerik | Görsel | Efekt |
|---|---|---|---|---|---|
| 1 | Giriş | Tam genişlik görsel + üstünde değil altında büyük başlık | "Deniz seviyesinden 2.100 metreye" | `kesfet-giris` | Yok |
| 2 | Köken hikâyeleri | Asimetrik iki sütun (masaüstü), mobilde görsel + metin | Guji, Huila, Nyeri: üretici, rakım, işleme; ürün kartına bağlantı | köken görselleri | Yok |
| 3 | Demleme rehberi | Numaralı adımlar dizisi (Kurasu referansı), veri satırları | V60 · Chemex · AeroPress: oran, öğütme, sıcaklık, süre | adım görselleri | Adım görseli görünür olunca solar (azaltılmış harekette yok) |
| 4 | Fırın ortağı | Tam genişlik bant | Tedarikçi hikâyesi + saatli çıkış tablosu | `kesfet-firin` | Yok |
| 5 | Barista notu | Metin sütunu (640 px) | Kısa deneme yazısı | — | Yok |
| 6 | Alt bilgi | — | Yasal notlar, demo notu, imza | — | — |

### 11.6 Görsel yönü

| Konu | Karar |
|---|---|
| Fotoğraf karakteri | Gün ışığı, yandan pencere ışığı ve net gölge; beyaz / açık gri taş zemin; nötr-soğuk renk sıcaklığı; tepeden ya da 45° çekim; yakın ve orta mesafe; insan yüzü yok, el en çok bir görselde |
| Kaynak | Unsplash (lisanslı, "Sponsored" / Unsplash+ hariç), gerekirse Pexels; mümkünse tek fotoğrafçı ya da tek çekim serisi |
| Arama sorguları | `coffee white background natural light` · `pour over coffee minimal bright` · `espresso glass white table top view` · `coffee beans window light shadow` · `croissant white plate daylight` |
| İhtiyaç listesi | öne çıkan / Keşfet girişi 3 · 4:3 ve 16:9 · ≥ 2400 px; ürün 24 · 1:1 kırpım · ≥ 1600 px; çekirdek 8 · 4:5 · ≥ 1600 px; Keşfet adımları 9 · 4:3 · ≥ 1600 px; fırın / tedarikçi 2 · 16:9 · ≥ 2400 px. Toplam ~46, aday 3 katı (~140) |
| Teslim | CDN özel loader (`images.unsplash.com/...?w={w}&q={q}&auto=format&fit=crop&crop=focalpoint&fp-x=&fp-y=`); odak noktası `media_assets`'te |
| Fotoğrafsız ürün | "Veri kartı" yedeği: kâğıt zeminde ürün türü ve 2–3 veri (köken, ölçü, sıcaklık) Plex Mono ile; harf avatarı yok (GK-17) |
| İkon seti | lucide, 1,5 px çizgi; alerjenler için metin + ikon (yalnız ikon yok) |

### 11.7 Hareket ve tema

| Konu | Karar |
|---|---|
| İmza hareketleri (K-28) | Motion kitaplığı yok (K-09); hepsi CSS + View Transitions API, yalnızca `transform` / `opacity`. **1. Fiyat rakamı kayması:** özelleştiricide toplam değişince her rakam kendi sütununda dikey kayar (Plex Mono tablo rakamları; 180 ms, `cubic-bezier(.2,.7,.2,1)`); değişmeyen rakam yerinde kalır. **2. Ürün panelinin açılışı:** satırdaki 72 px küçük görsel, View Transitions paylaşılan öğesiyle (`view-transition-name`) panelin üstündeki 16:10 görsele büyür, panel alttan yükselir (260 ms); kapanışta tersine. **3. Hızlı ↔ Keşfet geçişi:** sayfa geçişinde üst çubuk sabit kalır, içerik eksen boyunca kayarak solar (Hızlı → Keşfet sağdan, geri dönüş soldan; 300 ms); kategori çubuğu Keşfet'in bölüm diziniyle yer değiştirir |
| Diğer efektler | Kategori çipinin altındaki vurgu çizgisinin kayması; Seçtiklerim sayacında rakam kayması. Ekranda aynı anda en çok bir büyük efekt (GK-18) |
| Azaltılmış hareket | `prefers-reduced-motion: reduce` → bütün hareketler kapanır (View Transitions dahil: `::view-transition-*` animasyonları `none`); durum değişikliği anlık. Playwright varsayılanı `reducedMotion: "reduce"`, hareket ayrı testte (D-018 dersi) |
| Koyu mod | Akşam takımı "Gece defteri" (§11.2), ayrı tasarlanmış: 19:00–06:00 arası ve `prefers-color-scheme: dark` |
| Tema presetleri | Uygulanmaz (özel tema); hazır temada mekân başına token (§11.8) |

### 11.8 Sade (hazır tema) ve platform paneli

| Konu | Sade | Panel ve platform |
|---|---|---|
| Rol | Referans uygulama; bütün yuvaların temeli; hazır temalı mekânların görünümü | Kartela'nın kendi arayüzü |
| Token'lar | Mekân başına `theme_config`: 1 hâkim renk + nötrler (kontrast testi CI'da), yarıçap ölçeği (keskin / yumuşak), yoğunluk | Kırık beyaz `#F7F7F5`, mürekkep `#18181B`, tek vurgu derin yeşil `#1F5F4A` |
| Yazı çiftleri | Katalog: (1) Inter Tight + Inter, (2) Fraunces yalnız `opsz`suz 600 + Source Sans 3, (3) IBM Plex Sans + IBM Plex Sans Arabic (RTL) — seçilen tek çift yüklenir | Inter (değişken) |
| Yerleşimler | Hızlı: liste / kart / ızgara · Keşfet: akış / dergi | Standart 13: liste kartları, telefonda alt sekme çubuğu |
| RTL | Mantıksal CSS özellikleri (`margin-inline`, `inset-inline`); ikonların yönü | Panel yalnız LTR; çeviri ekranında RTL önizleme |
| Fotoğrafsız ürün (K-23) | **Birinci sınıf görünüm, vitrin öğesi:** fotoğrafı olmayan ürün "eksik" görünmez; tipografik ürün kartı (ad büyük, ölçü / porsiyon / köken veri satırı, temanın tek vurgusuyla ince bir çizgi), liste / kart / ızgara yerleşimlerinin her birinde ayrı tasarlanır. Kepçe "az fotoğraflı" kurgulanır; iki konsept önerisinde de bu görünüm birinci sınıf tasarlanır | — |
| İmza hareketi | Ürün paneli açılışı (alttan yükselme, 220 ms); Kepçe'nin kendi imza hareketi D-39a konseptinde | — |
| Görünümler (D-39, K-62) | `varsayilan`: Inter, beyaz kâğıt, yeşil vurgu. `tezgah` (Kepçe, konsept A "Tezgâh camı"): krem `#F6F1E7`, lacivert mürekkep `#1D2433`, tek vurgu domates `#B23A2B`; IBM Plex Sans + Plex Sans Arabic; keskin köşe, sıkı satır; tam / yarım porsiyon iki fiyat sütununda; ilk ekranda ilk Keşfet hikâyesinin kapağı; açılış (K-66): gözlü çelik tepsi, dört göz günün yemekleriyle dolar, göze dokunulunca sıradaki yemek gelir, tepsi tek dokunuşla Seçtiklerim'e eklenir | — |
| Örnek mekânlar | Sade kullanmaz; her birinin özel teması var (§11.9, K-66) | — |

### 11.9 Örnek mekânların temaları (K-66)

Her örnek mekân türünün kendi teması var: iskelet, yazı, gezinme, ürün listesi, Keşfet ve Bilgi ayrı; menü motoru, erişilebilirlik ve yasal blok ortak. Her temada bir ışık tasarlanır (açık ya da koyu), renk seçimi düğmesi yoktur. Alkollü ürün açılışta ve imza etkileşiminde yer almaz (BR-YSL-004).

| Mekân · tema | Konsept | Görünüm | İmza etkileşimi |
|---|---|---|---|
| Merdane Makarna · `merdane` | Kırmızı baskı, kesim tablosu | krem kâğıt, tek renk domates kırmızısı | önce makarnanın kesimi seçilir, kesime uyan ürün ve ölçüsü yanına gelir |
| Hasat · `hasat` | Çiftçi takvimi | kül yeşili kâğıt, italik antikva | on iki aylık mevsim çizelgesi; içinde bulunulan ay baş harf gibi büyük |
| Yosun Sushi · `yosun` | Karanlıkta tezgâh | siyah zemin, somon vurgu, ince grotesk | tezgâh sırasıyla dizilen fotoğraflar ve kendini dolduran sipariş fişi |
| Perde · `perde` | Sinema programı | kadife kırmızısı, gişe sarısı, art deco | açılan perde; menü üç perdelik oyun programı |
| Livar Balık · `livar` | Balık hâli tentesi | buz mavisi, lacivert tente, dar kalın yazı | balık çizimleri ve gram sürgülü terazi: tutar anında |
| Makam Meyhanesi · `makam` | Bakır tepsi | petrol yeşili, bakır | tepsiyi gösterir gibi meze seçilir (alkol açılışta yok) |
| Kıvılcım Ocakbaşı · `kivilcim` | Korun üstü | kömür siyahı, kor turuncusu, afiş yazısı | şişler mangalda; bir / bir buçuk porsiyon düğmesi |
| İmbik · `imbik` | Tat laboratuvarı | leylak, mor, yuvarlak etiketler | iki eksenli tat haritası ve karışımın bardak kesiti (alkolsüz) |
| Peksimet Fırın · `peksimet` | Kalkış panosu | kraft ve koyu ahşap kahvesi, daktilo | fırından çıkış saatleri havaalanı panosu gibi döner |
| Sahanda · `sahanda` | Pötikare sofra | mavi beyaz pötikare, bakır sahan | kişi sayısına göre donanan sofra ve toplam |
| Duble Burger · `duble` | Sarı siyah tabela | düz sarı, siyah, geniş yazı | katman katman kurulan burger; gerçek seçenek kuralları ve fiyat |
| Şezlong · `sezlong` | Koyun haritası | kum, şemsiye kırmızısı, deniz | on dört şemsiyeli harita; dokununca numara siparişe yazılır |
| Revak Otel · `revak` | Kemerli avlu | taş beji, koyu yeşil, ince antikva | kemerlerin ardında saate göre gök, 24 saatlik menü cetveli, kapı kartı |
| Kökten · `kokten` | Yapraktan toprağa | filiz yeşili, katman katman koyulaşan toprak | kâse kurucu; fiyat ve alerjen seçime göre |

Rakım'ın açılışı da aynı ölçüte getirildi: raftaki çekirdekler, yetiştikleri yüksekliğe göre çizilen bir kesitte durur. Platform ana sayfası on altı menüyü ilk ekrandan itibaren gösterir.

**Tekrar denetimi:** aynı düzeni paylaşan iki mekân olmaz. `ornek-mekanlar.spec.ts` her mekânın ayrı tema ve ayrı zemin rengi taşıdığını, `imza.spec.ts` her imzanın çalıştığını, `bundle-isolation.spec.ts` temaların birbirinin paketine girmediğini denetler.

### 11.10 İşletme ana sayfaları (K-68)

Menü masada oturan misafire, ana sayfa henüz gelmemiş olana seslenir: burası neresi, neden gelmeliyim, ne zaman açık, nasıl yer ayırırım. Her sayfada açık / kapalı durumu, adres ve saatler, yol tarifi, telefon ve WhatsApp, menüye geçiş ve o işletmenin gerçekten kullandığı bir istek formu bulunur. Sıralamaları ve anlatım biçimleri ortak değildir.

| Mekân | Sayfanın fikri | Hareket |
|---|---|---|
| Rakım | Yükseklik kesiti: Guji'den Moda'ya inen yol ölçekli çizilir | fotoğraflar basamak basamak iner, yol kaydırdıkça çizilir |
| Merdane | Açılmış makarna kutusu: ön yüz, pişirme tablosu, pazar atölyesi, barkodlu arka yüz | merdane hamuru kaydırdıkça açar |
| Hasat | Tarla almanağı: bu haftanın sıraları, ürünün yolu, uzun masa | sıralardaki bitkiler tek tek çıkar |
| Yosun | Tezgâhta bir akşam: on iki tabure, ustanın sırası | tabure seçilir, parçalar sırayla geçer |
| Perde | Bir gösteri gecesi: program, üç perde, bilet, kapanış jeneriği | perde açılır, perdeler birbirinin üstüne kayar |
| Livar | Balığın saatleri: ağdan tabağa halat, kiloyla buz tezgâhı, mevsim takvimi | halat kaydırdıkça iner |
| Makam | Ud telleri, haftanın makamları, meze tepsisi | teller titrer |
| Kıvılcım | Ateşin karşısı: yukarıdan ocak, saat saat boş sandalye | kıvılcımlar yükselir |
| İmbik | Açılıştan önce laboratuvar: periyodik tablo, formül gibi alkolsüz içkiler | tüpler dolar, imbik damlar |
| Peksimet | Fırının gece vardiyası: hamurun on sekiz saati, kesilmiş somun, yarının ekmeği fişi | kadran döner |
| Sahanda | Yavaş sabah: yumurta ayarı, üreticili kavanozlar, sofradan denize yürüyüş | sahanlar yuvarlanıp oturur |
| Duble | Tek büyük tabela, üç dakikalık kronometre | burger katmanlarına ayrılır |
| Şezlong | Koyda bir gün: tente, ay ay deniz sıcaklığı, on dört yatak | güneş sayfayı boydan boya geçer |
| Revak | Küçük otel: kemerden Ayasofya, önce tarih, odalar, avlu, hamam | kemer açılır |
| Kökten | Toprağın kesiti: yaprak, kâse, kök, kompost | sayfa indikçe koyulaşır, kök uzar |
| Kepçe | Tezgâhın uzun günü: 04.30'da ocak, 11.00'de kapaklar; üç dilde | tencereler buğulanır |

Kurucu metinleri, kişi adları, odalar ve program kurgusaldır; demo notu şeritte durur. Yeni ana sayfa eklerken on altı sayfanın temas sayfasına yan yana bakılır: ilk ekranı ya da bölüm sırası başka birine benzeyen sayfa kabul edilmez.

## 12. Yönetim paneli

| Modül | İçerik | Eylemler | Rol | Öncelik |
|---|---|---|---|---|
| Pano | Bugün: tükenenler, okutma sayısı (saat şeridi), sonuçsuz aramalar, bileşen / enerji eksikleri | Hızlı: tükendi listesi, günün menüsü | Üye | P0 (iskelet) / P1 (istatistik) |
| Müsaitlik | Ürün listesi: tükendi anahtarı, günlük adet ±, fırından çıkış saatleri | Tek dokunuş, geri al (5 sn) | Personel | P0 |
| Günün menüsü | Tarih seçici, ürün seçimi, sıralama, "dünü kopyala" | Kaydet → etiket yenile | Personel | P0 |
| Menüler ve bölümler | Menü pencereleri (gün, saat, mevsim), pencere dışı davranışı, bağlam kısıtı, erişim (şifre) | Oluştur, sırala, kopyala, arşivle | Yönetici | P1 |
| Ürünler | Liste (arama, bölüm, durum, eksik bilgi filtresi); düzenleme sekmeleri | CRUD, kopyala, toplu durum, önizleme | Yönetici | P1 |
| Seçenekler ve kurallar | Gruplar, seçenekler, fiyat farkları, uyumluluk kuralları; kuralı denemek için küçük benzetim | CRUD, kural testi | Yönetici | P1 |
| Hikâyeler | Keşfet blokları: tür, koleksiyon, durak sırası, Markdown, galeri, ürün bağları | CRUD, sırala, yayınla | Yönetici | P1 |
| Medya | Izgara; kaynak, lisans, boyut, odak noktası, alt metin; kullanıldığı yerler | Yükle, Unsplash / Pexels kaydı ekle, odak noktası seç | Yönetici | P1 |
| Çeviriler | Dil başına eksik alanlar; satır içi düzenleme | Dil ekle / kaldır, düzenle | Yönetici | P1 |
| Fiyatlar | Toplu fiyat sihirbazı; fiyat geçmişi (grup ve satır) | Önizle, uygula, geri al | Yönetici | P1 |
| QR ve baskılar | Bağlamlar (masa, oda, şezlong, bölge); QR; kartlar; kapı önü ve masa listesi | Oluştur, toplu oluştur ("Masa 1–20"), yazdır | Yönetici | P0 (baskılar) / P1 |
| İçe aktarma | Şablon indir, yükle, doğrulama tablosu | Uygula / iptal | Yönetici | P1 |
| İstatistik | Okutma (bağlam × saat ısı haritası), en çok bakılanlar, dil, sonuçsuz aramalar; tarih aralığı | CSV dışa aktar | Yönetici | P1 |
| Ayarlar | Bilgi, saatler, diller, yasal notlar (alerjen beyanı, ek ücretler: yeme-içmede servis / kuver engelli) | Kaydet | Sahip | P0 |
| Ekip | Üyeler, roller, davet | Davet, rol değiştir, çıkar | Sahip | P0 |
| İşlem geçmişi | Kim, ne zaman, neyi, eski → yeni | Süz, dışa aktar | Sahip | P0 |
| Platform | Mekânlar (oluştur, alan adı, tema, kip), kullanıcılar | Oluştur, alan adı bağla, yeniden yayın | Platform yön. | P0 |

**En sık üç iş** (kılavuzsuz yapılabilmeli): 1. Telefondan bir ürünü tükendi işaretlemek. 2. Günün menüsünü seçmek. 3. Bir ürünün fiyatını değiştirmek.

**Mobil:** Alt sekme çubuğu: Pano · Müsaitlik · Ürünler · QR · Daha fazla.

## 13. CRM ve süreç yapısı

Uygulanmaz: ziyaretçi talep bırakmaz, satış süreci yok (araştırma §4). Garson çağır (P2) gelince "istek kutusu" (yeni → alındı → tamamlandı) eklenir.

## 14. Yasal, KVKK ve içerik gereklilikleri

| Gereklilik | Nerede | Durum |
|---|---|---|
| KVKK aydınlatma (panel kullanıcıları) | Platform `/panel/giris` altında bağlantı | Şablon — hukuki inceleme gerekir |
| Çerez politikası | Her mekân `/bilgi` + platform: zorunlu çerez (görünüm), `localStorage` (Seçtiklerim), çerezsiz istatistik; tercih merkezi gerekmez | Şablon |
| Gizlilik politikası | Platform | Şablon |
| Açık rıza / İYS | Uygulanmaz: pazarlama iletisi yok | — |
| Fiyat Etiketi: karekod + talep hâlinde basılı liste | Menü notu + D-32 masa listesi | RG 33044 (11.10.2025) |
| Fiyat Etiketi: kapı önü listesi, bütün ürünler | D-32 | RG 33044 |
| Servis / masa / kuver ücreti yasağı | BR-YSL-001 + menü notu | RG 33153 (30.01.2026); Q-01 |
| KDV dahil gösterim | BR-YSL-002 | RG 29044 |
| Bakanlık fiyat aktarımı | P2; veri modeli hazır | Usul ve esaslar ilan edilmedi (2026-11-04) |
| 14 alerjen | Her ürün + filtre + genel beyan | RG 29960, toplu tüketim 1.1.2020 |
| Bileşen ve enerji | Ürün alanları, eksik raporu, masa listesinde | 2026 kılavuz revizyonu; Q-04 |
| Alkollü içki | Motor alanları ve varsayılanlar (BR-YSL-004) | 4250 sayılı Kanun md. 6 (7584 sayılı Kanun'la değişik, RG 33286, 20.06.2026): reklam ve tüketiciye tanıtım yasak. Kaynaklar dijital menüyü ayrıca anmıyor; en dar yorum uygulandı (K-65), canlıda hukuki inceleme ister |
| Yurt dışına aktarım (Vercel, Neon Frankfurt) | Panel aydınlatma metni | Şablon |

**İçerik:** Rakım için ~55 ürün, 4 menü, 8 çekirdek, 6 Keşfet bloğu (köken ×3, demleme rehberi, fırın ortağı, barista notu); metinler sıcak ama teknik, abartısız. Demo notu yalnızca şeritte, alt bilgide ve yasal metinlerde (GK-16).

## 15. SEO planı

| Sayfa / küme | Hedef sorgu | Title kalıbı (son ekle ≤ 60) | Schema | İndeks |
|---|---|---|---|---|
| Mekân hızlı menü | "rakım kahve menü", "moda filtre kahve" | `Menü · {Mekân}` | `CafeOrCoffeeShop` / `Restaurant` + `hasMenu` → `Menu` / `MenuSection` / `MenuItem` (`offers`, `suitableForDiet`) | Canlıda evet |
| Keşfet | "v60 demleme oranı", "etiyopya guji tadım notu" | `{Başlık} · {Mekân}` | `Article`; rehber için `HowTo` | Evet |
| Ürün | "{ürün} {mekân}" | `{Ürün} · {Mekân}` (`fitTitle`) | `MenuItem` | Evet |
| Bilgi | "{mekân} adres saatler" | `Bilgi · {Mekân}` | `CafeOrCoffeeShop` (adres, saatler) | Evet |
| Dil sürümleri | EN / AR | aynı kalıp | `hreflang` alternatifleri + `x-default` | Evet |
| Platform tanıtımı | "çok mekânlı qr menü altyapısı" | `Kartela · Çok mekânlı QR menü` | `SoftwareApplication`, `Organization` | Evet |

**Mekân başına:** `metadataBase` = birincil alan adı; canonical; kendi `robots.txt` (demo kipte `Disallow: /`), `sitemap.xml` (dil × sayfa), manifest, favicon (`icon.tsx`, temanın glifinden), OG görseli (temanın token ve yazı tipleriyle üretilir). Mekânlar birbirine bağlantı vermez. Yol önekli önizlemede `noindex` + canonical gerçek alan adı.

**Ölçüm:** Kendi çerezsiz istatistiğimiz (QR-31); canlıda Search Console mekân başına.

## 16. Güvenlik, performans ve erişilebilirlik hedefleri

| No | Hedef | Değer | Nasıl ölçülür |
|---|---|---|---|
| NFR-01 | Mobil uyumluluk | 360–1536 px'te yatay kaydırma yok; dokunma hedefi ≥ 44 px | Playwright taşma testi (mekân matrisi) |
| NFR-02 | İlk ürün görünürlüğü | İlk ürün adı + fiyatı sunucu HTML'inde ve 390 × 844 ilk ekranda; FCP ≤ 1,5 sn (yavaş 4G benzetimi) | Lighthouse CI + e2e HTML denetimi |
| NFR-03 | Lighthouse mobil (menü sayfaları, her mekân; ortanca koşu) | Performans < 0,90 **hata**, < 0,95 uyarı (hedef 0,95; ADR-0006, K-40); FCP ≤ 1,5 sn **hata**; Erişilebilirlik ≥ 95, En iyi uygulamalar ≥ 95 | `lhci` mekân matrisi |
| NFR-04 | Core Web Vitals | LCP ≤ 2,0 sn · CLS ≤ 0,05 · INP ≤ 200 ms | Lighthouse, e2e CLS |
| NFR-05 | JS bütçesi | Çerçeve tabanı **177 KB gzip** (Next.js 16.4.3 + React 19.3.1, Faz 3'te istemci bileşensiz Rakım rotasında ölçüldü) + mekân rotası uygulama payı ≤ 50 KB → mekân rotası ≤ 227 KB; panel ≤ 177 + 130 KB; başka temanın modülü ve yazı tipi 0 bayt | `pnpm olcum:js --mekan`, `bundle-isolation.spec.ts`, `next-font-manifest` denetimi |
| NFR-06 | Çevrimdışı | İkinci açılış uçak kipinde başarılı | Playwright `context.setOffline(true)` |
| NFR-07 | Kiracı yalıtımı | 0 sızıntı | Kiracı test takımı |
| NFR-08 | Erişilebilirlik | WCAG 2.2 AA; axe'de ciddi / kritik yok; klavye ve ekran okuyucuyla alt panel; RTL'de okuma sırası | axe + klavye turu |
| NFR-09 | Güvenlik başlıkları | HSTS, CSP (statik + özetli satır içi betik; panelde nonce), `frame-ancestors 'none'`, Referrer-Policy | `headers.spec.ts` |
| NFR-10 | Hız sınırı | Panel girişi, gizli bölüm (P-02), istatistik ucu | Entegrasyon testi |
| NFR-11 | Karanlık mekân okunurluğu | Akşam takımında gövde ve soluk metin ≥ 7:1 (zemin ve yüzeyde), vurgu ≥ 4,5:1 her yüzeyde (§11.2: 14,09 · 7,77 / 7,03 · 7,42 / 6,71 / 6,06) | Kontrast testi |

## 17. Entegrasyonlar

| Entegrasyon | Amaç | Demo'da | Canlıda | Gizli bilgi |
|---|---|---|---|---|
| Unsplash / Pexels CDN | Stok görsel | Gerçek (CDN) | Gerçek ya da müşteri görseli | — |
| Vercel Blob | Panel yüklemeleri | ✓ | ✓ | `BLOB_READ_WRITE_TOKEN` |
| Vercel REST API + Deploy Hook | Alan adı ekleme, yeniden yayın | ✓ (yoksa elle adım listesi) | ✓ | `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_DEPLOY_HOOK_URL` |
| Vercel Cron | Günlük 04:00 işleri | ✓ | ✓ | `CRON_SECRET` |
| Resend | Panel daveti, parola sıfırlama | Demo kutusu | Gerçek | `RESEND_API_KEY` |
| Harita | `/bilgi`'de konum | Yalnızca "Yol tarifi" bağlantısı (harita gömmesi yok, bütçe) | Aynı | — |

## 18. Test planı ve kalite kapıları

| Katman | Kapsam | Araç |
|---|---|---|
| Birim | `domain/`: zaman pencereleri, müsaitlik, ürün kurucu, toplu fiyat, fiyat biçimi, çeviri düşmesi, `tr-TR` arama anahtarı; `lib/format`, `lib/money` | Vitest |
| Entegrasyon | Kiracı test takımı (RLS, bileşik FK, önbellek etiketleri); her panel eylemi: doğrulama, yetki (yanlış rol, başka mekân), çakışma; toplu fiyat geri alma; içe aktarma; gizli bölüm hız sınırı; migration boş veritabanına | Vitest + PostgreSQL |
| Tema konformansı | Her tema × uç durum fikstürü: yuva sözleşmesi, taşma, axe, ekran görüntüsü | Vitest + Playwright |
| Uçtan uca (mekân matrisi) | Her mekân × (mobil 390, masaüstü 1280): duman (menü, Keşfet, ürün, bilgi, 404), ekran görüntüsü karşılaştırması (`toHaveScreenshot`, temel görüntüler yalnızca CI Linux konteynerinde), görsel kalite (`gorsel-kalitesi.spec.ts`), SEO (`seo.spec.ts`, alan adı başına canonical), çevrimdışı, paket yalıtımı | Playwright |
| Lighthouse | Her mekânın hızlı menü + Keşfet + ürün sayfası; performans ≥ 0,95 hata | Lighthouse CI |
| Kural | Ortak altyapı (`src/platform/**`, `src/components/**`, `next.config.ts`) değişen PR'da bütün mekânlar; yalnızca bir tema değiştiyse o temanın mekânları | CI yol süzgeci |

**Demo senaryosu (bitti kanıtı, e2e `demo-senaryosu.spec.ts`):**
1. `rakim.localhost:3000/?b=M12` saat 09:30'da (tarayıcı saati) açılır → başlıkta "Masa 12" ve "Sabah · 12:00'ye kadar"; ilk ürün sunucu HTML'inde.
2. Filtre "Vegan" → süt içeren ürünler gizlenir; adres `?filtre=vegan`.
3. Arama "ısırgan" → sonuç yok → boş durum; istatistik ucuna 1 olay.
4. "Latte" → panel → 12 oz + yulaf + çift shot → fiyat 240 → 300 ₺ (tohumdaki fiyatlardan okunur).
5. "Soğuk demleme" → sıcak süt seçeneği pasif ve nedeni yazılı.
6. Seçtiklerime ekle (2 ürün) → "Garsona göster" → büyük yazılı liste, toplam.
7. Keşfet'e geç → V60 rehberi görünür → sayfayı yeniden aç → Keşfet açılır.
8. EN'e geç → çevirisi eksik açıklama TR gösterilir ve `lang="tr"`.
9. Çevrimdışı → yeniden yükle → menü açılır, "Çevrimdışı" notu.
10. Panelde personel olarak giriş (telefon) → "Panama Geisha" tükendi.
11. Rakım menüsünde ürün tükendi; Kepçe menüsünün önbelleği değişmemiş (etiket kaydı).
12. Yönetici: "Filtre" kategorisine %10, 5 ₺ yukarı → önizleme → uygula → geri al.
13. QR ve baskılar → kapı önü listesi: bütün ürünler, "Servis ücreti alınmaz", tarih.
14. `kepce.localhost:3000/ar` → `dir="rtl"`, günün menüsü bugünün ürünleri.

Kapılar: [kalite-kapilari.md](kalite-kapilari.md) (Faz 3'te S4'e göre işaretlenir)

## 19. Demo verisi ve canlıya geçiş planı

| Veri | Hacim | Uç durumlar |
|---|---|---|
| Rakım ürünleri | ~55 (9 bölüm, 4 menü: Sabah 08–12, Gün boyu, Akşam 18–22, Fırından saatli çıkış) | Fotoğrafsız 3 ürün, 80 karakterlik ad, tükendi, günlük adet bitmiş (Panama Geisha, günde 12), EN çevirisi eksik 4 alan, zorunlu seçenek, uyumsuz seçenek, mevsimlik (kış: salep bazlı içecek) |
| Rakım çekirdekleri | 8 (Guji, Yirgacheffe, Huila, Nyeri, Cerrado, Ruanda, Panama Geisha, ev harmanı) | 250 g paket fiyatı + fincan fiyatı |
| Rakım Keşfet | 6 blok, ~14 görsel | Görselsiz blok |
| Bağlamlar | 12 masa, "Pencere bar" bölgesi, "Teras" bölgesi (akşam token'ı) | Bilinmeyen kod |
| İstatistik | 10 haftalık sabit desenli geçmiş (hafta içi sabah tepe, hafta sonu öğleden sonra) | Sıfır okutmalı masa |
| Kepçe | ~45 ürün, 2 haftalık günün menüsü, yarım porsiyon, TR / EN / AR | AR çevirisi eksik alan, günün menüsü olmayan gün (pazar kapalı) |
| Panel kullanıcıları | Platform yöneticisi, Rakım sahibi / yöneticisi / personeli, Kepçe sahibi | Demo girişi giriş ekranında |

**Kurgusal olanlar:** platform, mekânlar, kişiler, fiyatlar; demo notu şerit, alt bilgi ve yasal metinlerde.
**Görsel kaynakları:** `docs/gorsel-kaynaklari.md` (mekân başına bölüm).

**Yeni mekân ekleme süresi hedefi (hazır tema, 1 iş günü = 8 saat):**

| Adım | Hedef süre |
|---|---|
| 1. `pnpm mekan:yeni {ad} --tema sade --diller …` | 10 dk |
| 2. İki konsept önerisi (token, yazı çifti, temsilî görsel) → onay | 45 dk (+ onay beklemesi sayılmaz) |
| 3. Görsel havuzu: 3 kat aday, temas sayfası, seçim, kayıt | 90 dk |
| 4. İçerik: menü (CSV içe aktarma ya da `menu.ts`), çeviriler, hikâyeler | 150 dk |
| 5. Tema yapılandırması + `/stil` incelemesi | 45 dk |
| 6. Mekân matrisi: temel ekran görüntüleri, Lighthouse, görsel kalite | 30 dk |
| 7. Görsel inceleme turu (1440 / 390) + düzeltmeler | 60 dk |
| 8. Alan adı + yayın + canlı duman testi | 30 dk |
| **Toplam** | **7 sa 40 dk** |

**Özel tema:** 3–5 iş günü (konsept + görsel 0,5 · tema bileşenleri 1,5–2,5 · imza etkileşimi 1–1,5 · içerik ve inceleme 0,5).

**Canlıya geçiş:** [16-ortamlar-ve-yayin §8](standartlar/16-ortamlar-ve-yayin.md#8-demodan-canlıya-geçiş) + projeye özel: mekân `mode: live`; Vercel Pro (ticari); özel alan adı + `www`; servis ücreti / alkol kuralları güncel mevzuatla yeniden doğrulanır; Bakanlık fiyat aktarımı usul ve esasları kontrol edilir; gerçek görseller (orijinal dosyalar).

## 20. Yayın ve operasyon

| Konu | Karar |
|---|---|
| Ortamlar | Yerel (Docker, `*.localhost`) · Önizleme (Vercel + Neon dalı; `?mekan=` ve `/m/{slug}`) · Üretim (Hobby, demo) |
| Barındırma planı | Vercel Hobby (demo, ticari değil); gerçek mekân → Pro |
| Alan adı | Platform `kartela-platform.vercel.app` (K-38); mekânlar `rakim-kahve.vercel.app`, `kepce-lokanta.vercel.app` (bağlı ve doğrulandı, 2026-11-04), `merdane-kartela.vercel.app`, `hasat-kartela.vercel.app`, `yosun-kartela.vercel.app`, `perde-kartela.vercel.app`, `livar-kartela.vercel.app`, `makam-kartela.vercel.app`, `kivilcim-kartela.vercel.app`, `imbik-kartela.vercel.app`, `peksimet-kartela.vercel.app`, `sahanda-kartela.vercel.app`, `duble-kartela.vercel.app`, `sezlong-kartela.vercel.app`, `revak-kartela.vercel.app`, `kokten-kartela.vercel.app` (D-41…D-54); sonraki mekânda ad alınmışsa `{ad}-kartela.vercel.app` ve gerçekleşen ad bu satıra yazılır (K-26). Özel alan adı sonradan panelden (D-19). Hobby'de proje başına 50 alan adı |
| Yerel adresler | `localhost:3020` (platform), `rakim.localhost:3020`, `kepce.localhost:3020`; PostgreSQL `localhost:5436` (K-30) |
| İzleme | Uptime: platform `/api/health` (harita sürümü, veritabanı) + her mekânın ana sayfası |
| Yedek | Neon zamana göre geri dönüş; içerik `content/` altında git'te |
| Zamanlanmış işler | Vercel Cron 04:00: `menu:*` etiketleri, günlük adet, tükendi temizliği, istatistik toplama |
| Teslim | Demo: uygulanmaz. Gerçek mekânda: mekân sahibi hesabı (davet + 2FA), admin kılavuzu |

## 21. Portfolyo planı

| Sıra | Ekran | Cihaz | Neden |
|---|---|---|---|
| 01 | Rakım hızlı menü (sabah) | Telefon | Konsept + hız |
| 02 | Rakım kahve özelleştirici (fiyat değişirken) | Telefon | İmza etkileşimi |
| 03 | Rakım çekirdek kartı + Keşfet demleme rehberi | Telefon + masaüstü | Anlatım katmanı |
| 04 | Rakım akşam kipi | Telefon | Saate göre tema |
| 05 | Kepçe günün menüsü (TR) ve aynı ekran AR | Telefon × 2 | Hazır tema + RTL |
| 06 | Aynı menü motoru, iki mekân yan yana | Telefon × 2 | "Tek altyapı, N deneyim" |
| 07 | Panel müsaitlik (telefon) | Telefon | Personel iş akışı |
| 08 | Panel toplu fiyat önizleme | Masaüstü | İşletme verimi |
| 09 | QR kartları + kapı önü listesi (baskı) | Masaüstü | Mevzuat çıktıları |
| 10 | İstatistik ısı haritası | Masaüstü | Çerezsiz ölçüm |
| 11 | Platform tanıtımı + mimari şema | Masaüstü | Vaka çalışması |

**Video:** mekân başına 15–30 sn telefon ekran kaydı (Playwright video, 390 × 844): Rakım (QR → özelleştir → Seçtiklerim → Keşfet), Kepçe (günün menüsü → AR). **Mockup:** 3 (Rakım üç telefon, iki mekân yan yana, panel masaüstü). **Vaka çalışması:** `portfolyo/vaka-calismasi.md` "Tek altyapı, N farklı deneyim" (mimari, tema sözleşmesi, ölçümler: mekân başına JS, Lighthouse, deneme mekânı süresi).

## 22. Kapsam dışı, riskler ve açık sorular

**Kapsam dışı / sonraki faz (P2):**

| Özellik | Neden | Ne zaman |
|---|---|---|
| QR-37 Garson çağır / masadan sipariş | Sabit karar; veri modeli `contexts` + `features` anahtarlarıyla hazır | Ayrı faz (hesap modeli B'ye geçer) |
| QR-36 Bakanlık fiyat aktarımı | Usul ve esaslar ilan edilmedi | İlan sonrası 3 ay içinde |
| ~~Diğer 14 mekân türü (makarna, sushi, meyhane, plaj barı, otel oda servisi …)~~ | Yapıldı (2026-12-30, K-64) | D-41…D-54 |
| Rezervasyon, sadakat, hediye çeki | Sektör modülünde var, brifte yok | — |
| Sunucuda PDF üretimi | Yazdırma CSS'i yeterli (K-10) | Talep olursa |
| Vercel Edge Config ile alan adı haritası | ADR-0002 yeniden değerlendirme koşulu | ~20 mekân |
| Gerçek zamanlı müsaitlik (yeniden yüklemesiz) | Statik model + etiket yenileme yeterli | Sipariş fazıyla |

**Riskler:**

| No | Risk | Etki | Önlem |
|---|---|---|---|
| RSK-01 | Next.js 16 + React 19 çerçeve tabanı (~165 KB gzip) mobil Lighthouse ≥ 95'i zorlar | Hız hedefi tutmaz | Faz 3'te boş tema rotasında taban + Lighthouse ölçümü (erken sinyal); istemci adaları minimum; filtre, kurucu, galeri ilk etkileşimde; yazı tipi 4 dosya. Tutmazsa hedef sessizce düşürülmez: K-27'deki yol (ADR + K- kararı) |
| RSK-02 | Tema başına üretilen rota dosyaları elle değiştirilip sapar | Sözleşme dışı davranış | Üretim imzası + CI'da yeniden üretip fark denetimi |
| RSK-03 | Ekran görüntüsü karşılaştırması işletim sistemine göre oynar | Yanlış alarm | Temel görüntüler yalnızca CI'daki Playwright konteynerinde; eşik %0,2; yerelde güncelleme yok |
| RSK-04 | Mevzuat: servis ücreti yasağı brifle çelişiyor; gizli bölüm "bütün ürünler listede" kuralıyla; alkol tanıtımı doğrulanamadı | Yasal uyumsuz demo | BR-YSL-001…004; Q-01, Q-03; bar / meyhane diliminde resmî metin |
| RSK-05 | Vercel Hobby: ticari kullanım yasak, 50 alan adı / proje | Gerçek müşteride plan değişimi | Plan §20; teklifte Pro maliyeti |
| RSK-06 | Neon soğuk başlangıç | Panel ve istatistik ucu yavaş | Menü statik (etkilenmez); istatistik `sendBeacon` (bekletmez); panelde yükleniyor durumu |
| RSK-07 | Türk ev yemekleri için tek seri stok fotoğraf zor (Kepçe) | Deneme mekânı görsel olarak zayıf | Fotoğrafsız ürün görünümü birinci sınıf; Kepçe konseptinde "az fotoğraflı" seçenek |
| RSK-08 | S4 kapsamı ~123 puan, ~18 gün | Takvim kayması | İki faz; Faz 1 sonunda kahveci yayında (değer erken) |
| RSK-09 | RLS + havuzlu bağlantıda `set_config` kapsamı yanlış kurulursa sızıntı | Güvenlik | İşlem kapsamlı `set_config(..., true)` zorunlu; test takımı paralel işçilerle koşar |

**Açık sorular:** Hepsi 2026-11-04'te kapandı.
- [x] Q-01 **Servis ücreti** → Evet (K-21): yeme-içmede servis / masa / kuver kalemi engellenir; not yasal blokta, `/bilgi`'de ve basılı listelerde, ayrı şerit yok; diğer ek ücret türleri tanımlanabilir; otel oda servisi o mekânda araştırılır.
- [x] Q-02 **Deneme mekânı** → Kepçe Esnaf Lokantası, TR + EN + AR (K-22, K-23): "az fotoğraflı"; Sade'nin fotoğrafsız ürün görünümü vitrin. Meyhane sonraki mekânlardan biri; alkol mevzuatı o dilimde resmî metinden okunur.
- [x] Q-03 **Gizli bölüm** → Evet (K-25): ürünler kapı önü ve basılı listede; şifre yalnızca dijital sunum ve anlatımı açar.
- [x] Q-04 **Bileşen ve kalori** → Evet (K-24): birinci sınıf alan, panelde eksik raporu, demo verisi eksiksiz; kalori ürün panelinde görünür, menü satırlarında görünmez.
- [x] Q-05 **Alan adları** → `*.vercel.app` (K-26): `kartela`, `rakim-kahve`, `kepce-lokanta`; alınmış ad `{ad}-kartela.vercel.app`; özel alan adı sonradan panelden eklenebilir.

## 23. İlerleme ve karar günlüğü

İlerleme: [ilerleme.md](ilerleme.md)

| No | Tarih | Karar | Gerekçe |
|---|---|---|---|
| K-01 | 2026-11-04 | Kapsam seviyesi S4; iki faz (Faz 1: 66, Faz 2: 57 puan) | Çok kiracılı yapı kilit sinyali; bütçe faz başına ≤ 70 |
| K-02 | 2026-11-04 | Hesap modeli A; panel çok rollü, platform yöneticisi ve sahip için 2FA | Ziyaretçi işlem yapmıyor |
| K-03 | 2026-11-04 | V1 + ADR-0001…0005 | Brif mimari karar istedi |
| K-04 | 2026-11-04 | Brifte "hız hedefleri" ve "kabul ölçütü" altında açıkça istenenler puandan bağımsız P0 (QR-17, QR-35) | DERSLER D-031 |
| K-05 | 2026-11-04 | GK-01 uyarlaması: mekân sitesinde ilk ekran menüdür; baskın görsel rolünü ilk etkin bölümün tam genişlik "öne çıkan ürün" fotoğrafı üstlenir | Brif "ilk ekran her zaman menü"; GK-01 telefonda baskın görsel istiyor; ikisi birlikte sağlanır |
| K-06 | 2026-11-04 | `DEMO_MODE` yerine `venues.mode`; platform işlemleri için `PLATFORM_DEMO` | Brif |
| K-07 | 2026-11-04 | `site_settings` yerine `venue_settings` (mekân) + `platform_settings` (platform) | Brif |
| K-08 | 2026-11-04 | next-intl kullanılmaz; içerik çevirisi veride, arayüz metni tipli sözlükte | Paket bütçesi |
| K-09 | 2026-11-04 | Mekân sayfalarında Motion yok; CSS + View Transitions | Paket bütçesi |
| K-10 | 2026-11-04 | PDF'ler yazdırma CSS'li HTML'den tarayıcıyla | Vercel'de başsız tarayıcı yok; tema baskıda da geçerli |
| K-11 | 2026-11-04 | Yeme-içme mekânında servis / masa / kuver ücreti engellenir (Q-01 onayına bağlı) | RG 33153 |
| K-12 | 2026-11-04 | Bileşen ve enerji birinci sınıf alan (Q-04 onayına bağlı) | 2026 kılavuz revizyonu |
| K-13 | 2026-11-04 | Platform çalışma adı "Kartela" | Portfolyo anlatısı |
| K-14 | 2026-11-04 | Deneme mekânı esnaf lokantası "Kepçe" (Q-02 onayına bağlı) | Yapısal farklılık + RTL kanıtı |
| K-15 | 2026-11-04 | Z-05, Z-13, Z-15, Z-29 uygulanmaz | Ziyaretçi formu ve kişisel veri yok |
| K-16 | 2026-11-04 | Stok görsel CDN loader; yüklenen görsel `sharp` türevleri; Vercel optimizasyonu kullanılmaz | Kota hesap başına ve paylaşılıyor |
| K-17 | 2026-11-04 | Menü sayfalarında Lighthouse performans eşiği 0,95 **hata** (standartta 0,90 uyarı) | Brifin hız hedefi |
| K-18 | 2026-11-04 | İç rota öneki `/tema-{tema}/{mekan}/{dil}` (brifteki `/_m/` özel klasör olduğu için kullanılamaz) | ADR-0001 notu |
| K-19 | 2026-11-04 | **Plan onaylandı; Rakım konsepti A "Demleme Defteri".** Akşam takımı ("Gece defteri") açık temanın tersine çevrilmesiyle değil ayrı tasarlandı; vurgu `#E8955F` koyu zeminde ölçülerek seçildi (§11.2) | Kullanıcı kararı |
| K-20 | 2026-11-04 | Açık takımda tükendi rengi `#6B665E` (5,05:1); vurgu `--surface-muted` üzerinde metin olarak kullanılmaz (4,42:1) | Ölçülen kontrast |
| K-21 | 2026-11-04 | Q-01 kapandı: BR-YSL-001 onaylandı; "Servis, masa ya da kuver ücreti alınmaz" yalnızca yasal blok, `/bilgi` ve basılı listelerde, menüde ayrı şerit yok (GK-16); diğer ek ücret türleri tanımlanabilir; otel oda servisi o mekânın diliminde araştırılır | Kullanıcı kararı |
| K-22 | 2026-11-04 | Q-02 kapandı: deneme mekânı Kepçe Esnaf Lokantası (Sirkeci, TR + EN + AR). Meyhane sonraki mekânlardan biri; alkol mevzuatı o dilimde resmî metinden okunur | Kullanıcı kararı |
| K-23 | 2026-11-04 | Kepçe "az fotoğraflı" kurgulanır; Sade'nin fotoğrafsız ürün görünümü birinci sınıf ve vitrin öğesi; D-39a'daki iki konseptte de birinci sınıf tasarlanır (§11.8) | Kullanıcı kararı; RSK-07 |
| K-24 | 2026-11-04 | Q-04 kapandı: bileşen ve enerji birinci sınıf alan; panelde eksik raporu; demo verisi eksiksiz dolu; ziyaretçide kalori ürün panelinde görünür, menü satırlarında görünmez | Kullanıcı kararı |
| K-25 | 2026-11-04 | Q-03 kapandı: gizli bölüm ürünleri kapı önü ve basılı listede; şifre yalnızca dijital sunum ve anlatımı açar (BR-YSL-003, BR-GZL-001) | Kullanıcı kararı |
| K-26 | 2026-11-04 | Q-05 kapandı: `kartela.vercel.app`, `rakim-kahve.vercel.app`, `kepce-lokanta.vercel.app`; ad alınmışsa `{ad}-kartela.vercel.app` ve plana yazılır; özel alan adı sonradan panelden eklenebilir | Kullanıcı kararı |
| K-27 | 2026-11-04 | **RSK-01 yolu:** Faz 3'te boş tema rotasında çerçeve tabanı ve Lighthouse ölçülür ve kurulum raporunda bildirilir. 0,95 tutmazsa hedef sessizce düşürülmez: yeni bir K- kararı ve ADR ile menü sayfalarında 0,90 altı **hata**, 0,95 altı **uyarı** olur; asıl sert hedef "ilk ürün adı ve fiyatı ilk boyamada (FCP) görünür, FCP ≤ 1,5 sn" olarak kalır | Kullanıcı kararı |
| K-28 | 2026-11-04 | Görsel etki ana hedeflerden biri. Motion yok (K-09) kalır; her mekânın CSS + View Transitions ile en az bir imza hareketi plana yazılır. Rakım: fiyat rakamı kayması, ürün paneli açılışı, Hızlı ↔ Keşfet geçişi (§11.7). Sade: ürün paneli açılışı; Kepçe'ninki D-39a'da. Bütün hareketler `prefers-reduced-motion`'da kapanır | Kullanıcı kararı |
| K-29 | 2026-11-04 | Faz 1'in son dilimi (D-22) bitip Rakım yayına çıkınca durulur; teslim: yayın adresi, 1440 ve 390 px ekran görüntüleri, 30 sn telefon ekran kaydı, kısa rapor. Faz 2'ye geçişi kullanıcı onaylar | Kullanıcı kararı |
| K-30 | 2026-11-04 | Yerel port 3020 (brifteki 3000 yerine; 3000'de başka bir projenin sunucusu çalışıyor, Levha dersi: yanlış sunucuya test koşmak); yerel PostgreSQL ana bilgisayar portu 5436 | Port çakışması |
| K-31 | 2026-11-04 | Diğer varsayımlar onaylandı: Kartela, Rakım (Moda, TR + EN), Kepçe (Sirkeci), VR-06 telefonu, açık GitHub deposu; görsel karşılaştırma sayfası yapılmaz | Kullanıcı kararı |
| K-32 | 2026-11-04 | `experimental.globalNotFound` açık: eşleşmeyen adresler için `app/global-not-found.tsx` | Çok kök düzenli uygulamada (ADR-0003) belgelenmiş tek yol; PF-08'e bilinçli istisna |
| K-33 | 2026-11-04 | Statik sayfaların CSP'si `script-src 'self' 'unsafe-inline'`; ön boyama betiği için özet **eklenmez** (ADR-0005 düzeltildi) | CSP 2+ tarayıcılarda özet ya da nonce `'unsafe-inline'`'ı geçersiz kılar; Next.js'in nonce'suz satır içi betikleri kırılır |
| K-34 | 2026-11-04 | Markdown (yasal metin, Keşfet) `react-markdown` + `remark-gfm` ile yalnızca sunucuda; `marked` + `sanitize-html` kullanılmaz | Ham HTML üretilmez, temizleyiciye gerek kalmaz; istemciye JS inmez |
| K-35 | 2026-11-04 | `global-not-found.tsx` ve `global-error.tsx` kendi kendine yeter: paylaşılan CSS ya da `next/font` içe aktarmaz; platform paylaşım görseli `/og/platform` rota işleyicisinde, simge `public/kartela-icon.svg` | Faz 3 ölçümü: global 404'ün içe aktardığı platform CSS'i / Inter, Rakım menüsünde `Link` başlığıyla ön yüklendi (+132 KB, LCP 3,6 sn). Rota grubundaki meta görsel dosyaları karmalı adres alıyor (`/opengraph-image-1tixr7`) |
| K-36 | 2026-11-04 | Rakım'ın veri yazı tipi (IBM Plex Mono) ön yüklenmez (`preload: false`); fiyat ve veri satırları yedek monospace'ten `swap` ile geçer | Yavaş 4G benzetiminde öne çıkan fotoğraf (LCP) yazı tipleriyle bant genişliği paylaşıyordu; LCP 3,0 → 2,9 sn, performans 0,94 → 0,95 |
| K-38 | 2026-11-04 | Platform alan adı `kartela-platform.vercel.app`: `kartela.vercel.app` başka bir Vercel hesabına ait (403). K-26 kalıbı (`{ad}-kartela`) platformun kendisi için `kartela-kartela` olacağından açıklayıcı sonek seçildi. Vercel'in kendiliğinden verdiği `kartela-jade.vercel.app` da projede durur | Alan adı alınmış |
| K-50 | 2026-11-27 | **Platform yöneticisi (D-19, REQ-021):** (1) Panelde değişen kip ve bağlanan alan adları derleme anında kayda katman olarak girer: Vercel derlemesi tohumdan sonra `pnpm venues:export` ile veritabanındaki kipi ve etkin alan adlarını `content/mekanlar/yayin.ts`'e yazar, `registry.ts` bunu dosyaların üstüne koyar (`applyOverlay`). Yönlendirme yine derleme anında kurulur, menü isteğinde veritabanına gidilmez (ADR-0002). Depoda bu dosya boştur. (2) Tohum, var olan mekânın kipini artık ezmez (canlıya alınmış mekân bir yayınla demoya dönmez). (3) Alan adı: kayıt `venue_domains`'e (bekliyor), `VERCEL_API_TOKEN` varsa Vercel'e eklenir ve doğrulama oradan okunur; yoksa panel elle adımları gösterir ve yönetici doğrular. Birincil alan adı panelden kaldırılmaz. Yeniden yayın `DEPLOY_HOOK_URL` ile; yoksa elle. (4) Mekân oluşturma ve tema değişikliği panelde değil, `pnpm mekan:yeni` (D-21) ile: içerik dosyaları ve özel tema kod ister. (5) Kullanıcılar: hesap listesi, üyelikler, iki adım durumu, platform yöneticisi rolü (kendi rolü değiştirilemez, değişen kişinin oturumları düşer); mekân rolleri mekânın Ekip sayfasından. (6) Demo platform yöneticisi her şeyi görür, hiçbir şeyi değiştiremez (herkese açık demo hesabı). (7) Next.js 16.4.3 bilinen bir açık nedeniyle derlemeyi reddetmeye başladı → 16.4.6 | Tek kaynak hâlâ derleme anı haritası; panel bu haritayı besleyen veriyi değiştirir, yeniden yayın onu yayına taşır. Mekân oluşturmayı panele koymak, kodu olmayan bir tema ağacı ya da içeriksiz bir mekân üretirdi |
| K-51 | 2026-12-09 | **Medya yükleme (D-28, BR-MDY-001):** (1) Yükleme sunucu eylemiyle; gövde sınırı 4 MB (`serverActions.bodySizeLimit`), Vercel işlevinin 4,5 MB istek sınırının altında. 4 MB'tan büyük (10 MB'a kadar) dosyayı tarayıcı 2560 px'e küçültüp WebP olarak yeniden kodlar; 10 MB üstü tarayıcıda reddedilir. Sunucu kuralı aynı: ≤ 10 MB, magic byte, `sharp` ile yön düzeltme, meta veri silme, 640…2560 WebP türevleri (fotoğraftan geniş türev yok, kısa kenar ≥ 320). (2) Sıra: yetki + P-08 hız sınırı kısa bir işlemde, işleme ve depolama işlem kapalıyken, kayıt + işlem geçmişi ikinci işlemde; kayıt düşerse dosyalar silinir. (3) Depo: `BLOB_READ_WRITE_TOKEN` varsa Vercel Blob (herkese açık, değişmez adres `{mekân}/{görsel}/{genişlik}.webp`); yoksa yerelde ve CI'da `.data/media` + `/api/medya/…`; Vercel'de token yoksa yükleme kapalı, panel bunu söyler. (4) Görsel yükleyici, isteğe uyan en dar türevi seçer (Vercel görsel optimizasyonu yine kullanılmaz, K-16). (5) Kullanılan fotoğraf silinmez; kullanıldığı yer sayısı gösterilir | İstemciden doğrudan Blob'a yükleme (`@vercel/blob/client`) ek bir belirteç uç noktası ve iki ayrı yol isterdi; fotoğrafların çoğu 4 MB altında, üstü tarayıcıda zararsızca küçülür |
| K-52 | 2026-12-09 | **Çeviri ekranı (D-29):** mekânın dil kümesi kayıt defterinden (`content/mekanlar/{ad}/mekan.ts`) gelir ve derleme anında rotaları, `hreflang`'i ve site haritasını belirler; panelden dil eklemek / kaldırmak yeniden derleme ister, bu yüzden panelde yoktur (QR-26'nın "dil ekle / kaldır" kısmı platform işi: kayıt + yayın). Ekran yalnız Türkçe dışındaki dilleri gösterir; Türkçe her kaydın kendi sayfasında yazılır. Çevrilebilir alanlar sabit bir kayıttan (tür + alan) okunur; formdan gelen ad bu kayıtta yoksa yok sayılır. Boş alan çeviriyi siler (ziyaretçi Türkçeye düşer); sürümlü kayıtlarda (menü, ürün, hikâye) çeviri sürümü artırır | Dil kümesi statik rotaların parçası (ADR-0002 v2, ADR-0003); çalışma anında dil açmak statik sayfa modelini bozar |
| K-53 | 2026-12-10 | **Fiyat geçmişi (D-30, BR-FYT-003/004):** (1) `price_batches` türü `bulk` / `edit` / `revert`; ürün formundaki tek fiyat değişikliği de `edit` partisi olarak geçmişe yazılır, geri alma `revert` partisi olur ve geri aldığı partiye bağlanır. (2) Ürün formu fiyat satırlarını konumla eşleyip yerinde günceller; satır kimliği korunur. `price_changes.item_price_id` yabancı anahtar değildir: silinen satırın geçmişi kalır, geri alma onu "silinmiş" diye raporlar. (3) Toplu güncelleme ve geri alma ürünlerin `version`'ını artırır; açık bir ürün formu eski fiyatlarla kaydedemez. (4) Yüzde baz puanla (%8 = 800) tutulur; sıfır fiyat sıfır kalır, sonuç sıfırın altına inmez. (5) P-06 varsayılan yuvarlama şimdilik `config/limits` sabitidir (5 ₺'ye yukarı); mekân başına ayar gerekirse `venue_settings`'e taşınır | Geri almanın satırı bulabilmesi kimliğin kalıcı olmasına bağlı; sürüm artışı eşzamanlı düzenlemede sessiz üzerine yazmayı önler |
| K-54 | 2026-12-10 | **Bağlamlar ve QR kartları (D-31, QR-28):** (1) `contexts` tablosu: kod (mekân içinde tekil, `[A-Za-z0-9-]{1,16}`), tür (masa / oda / şezlong / bölge), ad, bölge, sıra. Bağlama özel menü ve belirteç türü D-37'de gerekirse sütun olarak eklenir. (2) Bağlamın adresi `/?b={kod}`; menü sayfası statik kalır, bağlam istemcide okunur (ADR-0005). Başlıkta yer adı ve bağlama göre menü D-37'de. (3) QR sunucuda `qrcode` ile SVG yoluna çevrilir (hata düzeltme M, 4 modül sessiz bölge); ziyaretçiye ve panele istemci JS'i inmez. (4) Kartlar mekânın kendi tema ağacında (`/yazdir/qr`), panel oturumu mekân alanına taşınamadığı için panelin ürettiği HMAC imzalı, P-11 süreli bağlantıyla açılır; sayfa `noindex`, `no-referrer`, `no-store`, robots'ta kapalı | Kartların mekânın yazı tipi ve renginde basılması tema ağacında olmayı gerektirir; alanlar arası oturum paylaşmak yerine kısa ömürlü imza daha dar bir yüzey |
| K-55 | 2026-12-10 | **Basılı listeler (D-32, REQ-029):** (1) Kapı önü ve masa listesi mekânın kendi alan adında, tema ağacında (`/yazdir/kapi`, `/yazdir/masa`), menünün önbellekli verisinden statik üretilir; herkese açık ama `noindex` (meta + `X-Robots-Tag`) ve robots'ta kapalı. (2) Ürün listede bir kez, ilk geçtiği menü sırasında; şifreli menünün ve tükenmiş ürünlerin fiyatı da yazılır (K-25, BR-YSL-003); bölüme yerleşmemiş yayındaki ürün kapanış grubunda. (3) Tarih baskı günüdür, tarayıcıda yazılır. (4) Kâğıt: kapı A4 iki sütun, masa A5; her baskı kendi adlı `@page`'ini kullanır | Tek veri kaynağı mevzuattaki "dijital ve basılı fiyat aynı" şartını kendiliğinden sağlar; ayrı bir baskı verisi tutmak iki fiyatın ayrışmasına yol açardı |
| K-56 | 2026-12-10 | **İçe aktarma (D-33, REQ-030, BR-AKT-001):** (1) Şablon yalnız CSV (UTF-8 BOM, `;` ayraç; Excel'de tablo olarak açılır); yükleme CSV ve XLSX (`papaparse`, `read-excel-file`, yalnız sunucuda). XLSX yazmak ayrı bir kütüphane isterdi, eklenmedi. (2) Satır, ürün formunun alanlarına çevrilir ve `parseItemForm` ile denetlenir; bölüm adla (iki menüde aynıysa `Menü / Bölüm`), tür / durum / alerjen Türkçe adıyla eşlenir. (3) `kod` sütunu ürünün kodudur: varsa ürün güncellenir, boş hücre mevcut değeri ve çevirileri korur, dolu fiyat hücresi bütün fiyat satırlarını değiştirir; yoksa kod yeni ürüne verilir. (4) `import_jobs` hücreleri saklar, doğrulama sonucunu saklamaz; önizleme ve uygulama aynı denetimi o anki veriyle yapar. Varsayılan "tümü ya da hiçbiri", seçimle yalnız geçerliler; iş bir kez uygulanır ya da iptal edilir. (5) Değişen fiyatlar `edit` partisi olarak (`rule.source = import`) fiyat geçmişine yazılır. (6) Yetki `content.edit` (ürün yazar); `contexts.edit` açıklamasından içe aktarma çıkarıldı | Tek doğrulama kaynağı (ürün formu) içe aktarılan ve elle girilen ürünün aynı kurala uymasını garanti eder |
| K-57 | 2026-12-10 | **Çerezsiz istatistik (D-34, REQ-031, BR-IST-001):** (1) Olay ucu `POST /api/olay` (mekân alan adında da aynı köken): `sendBeacon`, metin olarak JSON; her zaman 204. (2) Okutma = sekmede menünün ilk açılışı (`sessionStorage` bayrağı; çerez değil, sunucuya gitmez); ürün görüntüleme = hızlı menüde ürün panelinin açılışı (ürün sayfasına doğrudan gelişler sayılmaz); sonuçsuz arama yazma bittikten 1,5 sn sonra. (3) Tablolar yalnız toplamdır (`venue_id`, yerel gün / saat, bağlam / ürün / dil / terim, `count`); ziyaretçi, IP, tarayıcı ya da tam an tutulmaz. Sayaç satırı olduğu için `created_at` / `updated_at` taşımaz (04-veri sapması; zaman gün / saat sütunudur). (4) Hız sınırı mevcut veritabanı sayacıyla, anahtar tuzlu IP karması ve pencere süresince yaşar (gece işi siler); BR-IST-001'deki "bellekte" sunucusuz ortamda örnekler arası tutulamadığı için böyle. (5) Arama terimi küçük harfe çevrilir; rakam dizisi (≥ 4), @ ya da bağlantı içeren terim atılır. (6) Demo mekânlara 10 haftalık sabit desenli geçmiş; bağlamı olmayan demo mekâna Masa 1–8 | Mevzuat ve tasarım: çerez onayı gerektirmeyen, kişisel veri üretmeyen ölçüm; menünün statik kalması ve JS bütçesi |
| K-58 | 2026-12-10 | **İstatistik ekranları (D-35, REQ-031, SCR-116, SCR-102):** (1) Aralık yalnız 7 gün / 4 hafta / 10 hafta (`?aralik=`), bugün dahil mekânın yerel günleriyle; varsayılan 4 hafta. (2) Isı haritası haftanın günü × saat; sütunlar aralıkta okutma görmüş ilk ve son saat arası (boş gece sütunu yok); tek renk tonu beş basamak, her hücrede sayı ipucu ve ekran okuyucu metni; tek dizi olduğu için açıklama yok, "Az … Çok" ölçeği var. (3) QR'a göre listede bütün bağlamlar sıfır dahil görünür; hiç okutulmayan "Hiç okutulmadı" yazar ve sayısı başlıkta uyarılır (yeri ya da kartı gözden geçirilsin). (4) CSV: gün × saat × QR satırı, `;` ayraç ve BOM (Excel); yalnız `stats.view`. (5) Pano: `stats.view` olan üyeye bugünkü okutma (dünle), 08–23 saatlik şerit (şimdiki saat koyu, gelmemiş saat boş) ve bugünün sonuçsuz aramaları. (6) P-04: aylık özete devretmek yerine 13 aydan eski satırlar gece işinde silinir (toplamlar zaten küçük; 13 aydan eskisine ekran yok); aynı iş süresi geçmiş hız sınırı pencerelerini (tuzlu IP karmaları) da siler — önceden hiç çağrılmıyordu | Mekân sahibinin sorusu "ne zaman, hangi masa, ne aranıyor"; veri en az, ekran tek bakışta |
| K-61 | 2026-12-10 | **Platform tanıtımı (D-38, REQ-034, SCR-050):** (1) Sayfa statik: hero (telefonda başlıktan hemen sonra baskın görsel, ardından metin ve tek dolu düğme), vitrin (Rakım akşam, Rakım Keşfet, Sade), vaka çalışması (sorun / yaklaşım / sonuç + dört ölçülebilir olgu), bir isteğin yolu (alan adı → tema ağacı → kiracı kapsamı → RLS). (2) Vitrin görselleri mekânların kendi sayfalarının ekran görüntüleridir; stok görsel olmadıkları için K-16'nın "depoya görsel indirilmez" kuralının dışındadır: `public/vitrin/{ad}/{640,960}.webp`, yükleyici panel yüklemeleriyle aynı genişlik merdivenini kullanır; `portfolyo/araclar/vitrin.mjs` sabit saatle yeniden üretir. (3) Kepçe D-39'da eklenince Sade vitrini Kepçe'nin görüntüsüyle değişir | Gerçek ürünün kendisi en dürüst vitrin; CDN'de olmayan görselin tek kopyası depo |
| K-68 | 2026-12-30 | **Her mekâna işletme ana sayfası (SCR-020, §11.10):** (1) Mekân kaydında `home: true` olan mekânda `/` işletmenin ana sayfası, `/menu` QR menüdür. `/menu` her mekânda yanıt verir; ana sayfası olmayan mekânda (`ornek`, yeni Sade mekânları) `/` menü kalır. (2) Basılı karekodlar değişmez: `/?b=…` ana sayfası olan mekânda da menüyü açar. Görünüm çerezi ana sayfayı gizlemez. (3) Ana sayfa temanın dosyasıdır (`src/themes/{tema}/home.tsx` + `home.css`): sahneler ortak bileşenden gelmez, ortak olan yalnız çerçeve, saat durumu, fotoğraf ve ürün bağlarıdır. Fiyat ve ürün adı yalnız menü verisinden okunur. (4) Hareket yalnız `transform` / `opacity`; hareket azaltmada ve JavaScript'siz sayfa tam görünür. (5) Rezervasyon ve sipariş formları WhatsApp iletisi hazırlar; sunucuda kişisel veri tutulmaz. (6) Alkollü ürün ana sayfada yer almaz (BR-YSL-004); kurgusal yorum ve puan yoktur. (7) Lighthouse: ana sayfada FCP ≤ 1,8 sn ve CLS ≤ 0,1 hata, performans < 0,90 uyarı; menüde K-40 eşikleri sürer | Kullanıcı isteği: her site gerçek bir işletmenin sitesi gibi kapsamlı olsun; ölçü Golden Börekçilik, Levha, Revnak ve Mehmet Elmas projeleri |
| K-67 | 2026-12-30 | **Derleme önbelleği kapalı:** `experimental.turbopackFileSystemCacheForBuild: false`. Vercel `.next/cache`'i önceki yayından geri yüklüyor; K-66 yayınında değişen iki tema dosyası (`sade.css`, `rakim.css`) eski içerikle derlendi, Kepçe ve Rakım'ın açılışı stilsiz çıktı | Doğru çıktı derleme süresinden önemli; Next.js bu durumu düzeltince yeniden denenir |
| K-66 | 2026-12-30 | **Her örnek mekâna özel tema (§11.9):** (1) K-64'teki "hazır temadan 14 görünüm" kararı kalktı: renk ve yazı değişse de mekânlar aynı sitenin varyantı gibi duruyordu. 14 mekânın her birine kendi teması yazıldı; içerik ve menü motoru aynı. (2) Sözleşmeye mekânın iskeletini belirleyen yuvalar eklendi: `Opening`, `ItemList`, `MenuHeading`, `MenuFrame`. (3) Sade'de yalnız `varsayilan` ve `tezgah` görünümleri kaldı; kullanılmayan 14 görünüm ve dört yazı tipi silindi. (4) Temada tek ışık tasarlanır; akşam takımı yalnız Rakım ve Sade'de. (5) Bütçe değişmedi (227 KB; en ağır menü 218 KB) | Kullanıcı geri bildirimi: "hepsi birbirinin aynı varyantı gibi"; rakip taraması arastirma.md §10 |
| K-65 | 2026-12-30 | **Alkol ve otel ücreti:** (1) 4250 sayılı Kanun md. 6'nın yeni metni alkollü içkinin tüketiciye tanıtımını her biçimiyle yasaklıyor; motor alkolü yalnız fiyat listesi satırı olarak kabul eder (BR-YSL-004), kısıt içerik doğrulamasında. İmbik alkolsüz karışımları öne alır, Şezlong alkolsüzdür. (2) Servis ücreti yasağının (RG 33153, 30.01.2026) otel oda servisini kapsayıp kapsamadığına dair kaynak bulunamadı; Revak'ta da ücret satırı yok | Belirsizlikte en dar yorum; canlı müşteride hukuki inceleme |
| K-64 | 2026-12-30 | **On dört örnek mekân (D-41…D-54):** (1) Motorun tanıdığı 16 türün kalan 14'ü birer kurgusal mekân olarak açıldı; hepsi hazır tema Sade (→ K-66: özel tema), TR + EN, içerik sürümü 1. (2) Her mekânın kendi görünümü var (→ K-66); renk kaydı istemci paketine girmesin diye `look-colors.ts`'te ayrı durur. Vurgu rengi metin olarak da kullanıldığı için eşiği 4,5. (3) Örnek konumlar türe göre: plaj barında şezlong, otelde oda. (4) CI'da e2e ve Lighthouse dörder parça; `e2e` adlı kapı işi ikisini birden ister | Kullanıcı isteği: bütün örnek siteler |
| K-63 | 2026-12-11 | **Demo içeriğinin canlıya taşınması (D-40):** (1) `content/mekanlar/icerik.ts`'te her mekânın içeriği bir `version` taşır; tohum yazdığı sürümü `venue_settings.content_version`'a kaydeder. (2) Menüsü olan mekâna tohum yine yazmaz (D-04); tek istisna: mekân `demo` kipindeyse ve dosyanın sürümü kayıtlıdan büyükse menü, hikâyeler, görsel kayıtları ve istatistikler silinip dosyadan yeniden yazılır. `live` kipindeki mekân hiçbir zaman. (3) Gün sonu işi (04.00) demo mekânların günün menüsünü dosyadaki haftanın günü listesinden önümüzdeki `days` iş gününe tamamlar; dolu günlere dokunmaz. (4) Keşfet ve Sade vitrininde stok kapak, gösterildiği en uzun orandan daha dikse CDN'de odak noktasından o orana kırpılır (`croppedImage`) | Panel düzenlemesi canlı mekânda dokunulmaz kalır; demo mekân her zaman dosyadaki içeriği gösterir ve iki hafta sonra boşalmaz |
| K-62 | 2026-12-10 | **Kepçe konsepti ve Sade görünümleri (D-39):** (1) Kullanıcı konsept A "Tezgâh camı"nı seçti (§11.8 "Görünümler"). (2) Mekâna özel ayar §11.8'deki serbest `theme_config` yerine **temanın tanımladığı adlı görünüm** olarak gelir: kayıt dosyasında `look: "tezgah"`, tema adı doğrular (bilinmeyen ad derlemeyi durdurur), kök düzen `<html data-gorunum>` yazar; renkler `looks.ts` ile `sade.css`'te aynıdır (uyum ve kontrast testi). Görünüm panelden değiştirilmez (P2): menü sayfaları statik ve derleme anında kayıttan üretilir (ADR-0002 v2); serbest renk seçimi kontrast denetimini panele taşırdı. (3) Tek Sade kök düzeni bütün Sade mekânlarına hizmet ettiği için `next/font` ön yüklemesi mekâna göre seçilemez (modüle bağlı; ya hepsi ya hiçbiri). Sade'nin yazı tipleri Türkçe alt kümelerle `public/fonts/sade/`'da kendi barındırılır, `sade.css` tanımlar, kök düzen yalnızca mekânın görünümüne ve sayfanın diline ait dosyalar için `<link rel="preload">` yazar; `/fonts/` mekân alan adlarında yönlendirmeden muaftır. Ölçüm: ön yüklemesiz FCP 1,68 sn, görünüme göre ön yüklemeyle 0,92 sn. (4) Sözleşmeye isteğe bağlı `ListCaption` yuvası eklendi (liste bloğunun üstünde sütun başlığı); taban tema boş bırakır. (5) Tencere yemekleri yalnızca "Günün tenceresi"nde. (6) Günün menüsü tarayıcıda seçildiği için (ADR-0005) sayfa ilk çizimde o menünün en kalabalık günü kadar yer ayırır; ayrılmazsa yemekler sonradan gelip sayfayı iter (Kepçe CLS 0,22 → 0) | Kullanıcı kararı (konsept); statik sayfa ve kontrast güvencesi |
| K-60 | 2026-12-10 | **Özel durumlar (D-37, REQ-033, SCR-006, BR-GZL-001, BR-BGL-001):** (1) Şifreli menü statik sayfada yalnız adı ve "Şifreyi girin" bağlantısıyla durur (menü listesinin sonunda); bölümleri ve yalnız o menüde olan ürünler sayfadan, aramadan ve hikâye bağlarından çıkar (`publicVenueView`). Basılı listeler ve panel tam görünümü kullanır (K-25). (2) Kapı `/gizli/{menü}`: istek başına üretilir, `noindex`, `no-referrer`, `no-store`, robots'ta kapalı, servis çalışanı saklamaz. Şifre sunucuda Better Auth'un scrypt karmasıyla denetlenir; P-02 adres + menü başına, tuzlu karma anahtarla (ham IP sayaçta yok). (3) Doğru şifre oturumluk (süresiz, tarayıcı kapanınca biten) `HttpOnly` çerez bırakır; değeri mekân + menü + geçerli şifre karması üzerine HMAC: şifre değişince açık oturumlar kapanır. (4) Demo mekânda şifre içerik dosyasında yazılır ve kapıda "Demo şifresi" ipucu olarak görünür (gizli değildir); canlı mekân şifreyi panelden verir, işlem geçmişine yalnız "değişti" yazılır. (5) Bağlama özel menü: `menus.contexts` dolu menü yalnız o kodların QR'ında görünür; kod istemcide okunduğu için statik sayfa onu taşır ama göstermez (içerik gizli değil, yalnız yere özgü). Başlıkta yer: "Masa 3 · Gün boyu". (6) Gün dilimi token'ları D-08 / D-14'te kuruldu (Rakım akşam takımı); bağlama göre token (bölgeye göre renk takımı) hiçbir mekânda gerekmediği için P2'ye bırakıldı | Şifreli içeriğin statik HTML'de olmaması ancak sunucuda üretimle sağlanır; menünün geri kalanı statik ve önbellekli kalır. Bağlam yalnız yer bilgisidir, güvenlik sınırı değildir |
| K-59 | 2026-12-10 | **Önizleme (D-36, REQ-032, SCR-120):** (1) Ürün formundaki "Önizle" formun o anki değerlerini kaydetmeden sunucuya yollar; kaydetmeyle aynı ayrıştırıcı (`parseItemForm`) denetler, hiçbir şey yazılmaz (`content.edit`). Formda olmayan bilgiler (görsel, seçenekler, ilişkiler, müsaitlik) kayıtlı üründen gelir; taslak ürün de önizlenir. (2) Ürün mekânın kendi kurucusuyla (`buildVenueView`) temanın `ItemView`'ına çevrilir; böylece önizleme ziyaretçinin göreceğinin aynısıdır. (3) Çizim temanın kendi önizleme sayfasında (`/tema-{tema}/[mekan]/[dil]/onizleme`, statik): panel onu kendi kökeninde `/m/{mekan}/onizleme` adresiyle 390 px çerçevede açar; sayfa "hazırım" der, panel ürünü `postMessage` ile yollar; iki taraf da yalnız aynı kökenden gelen iletiyi kabul eder. (4) Bu sayfa yalnız aynı kökenden çerçevelenebilir (`frame-ancestors 'self'`; diğer sayfalarda `'none'` / portfolyo kökenleri sürer), dizinlenmez (`X-Robots-Tag`, robots). (5) Dil seçilebilir; her seçimde ürün o dilde yeniden kurulur | Kaydetmeden görmek yanlış yayını önler; temanın gerçek bileşenleri kullanıldığı için önizleme ile menü ayrışmaz |
| K-49 | 2026-11-05 | **Panel temeli II (D-18b, REQ-021):** (1) Davet: bağlantı rastgele bir belirteç taşır, yalnız SHA-256'sı saklanır (`venue_invitations`, kiracı tablosu); adres başına tek açık davet, 7 gün. Açık kayıt kapalı kalır: davet edilen yeni adresin hesabını uygulama açar (Better Auth'un `signUpEmail`'i kapalı); parola en az 15 karakter ve sızdırılmış parola denetimi (HIBP k-anonimlik; servis yanıt vermezse kabul edilir ve kaydedilir, eklentiyle aynı servis). Var olan hesap daveti kendi parolasıyla kabul eder. E-posta, davet kaydı işlendikten sonra işlemin dışında gönderilir. (2) BR-YTK-003 sahip satırları `for update` ile kilitlenerek denetlenir; iki sahip birbirini aynı anda indiremez. Rol değişen ya da çıkarılan kişinin bütün oturumları düşer. (3) Parola sıfırlama bağlantısı panelin kendi sayfasına (`/panel/giris/sifre/yeni`) ve yalnız izinli bir platform host'una kurulur (sahte Host başlığıyla bağlantı zehirleme yok); demo hesaplarına bağlantı gitmez. Belirteçli sayfalar `no-referrer` + `noindex`. (4) Ayarlar sürüm alanıyla kaydedilir; eşzamanlı düzenleme üzerine yazılmaz, çakışma bildirilir. Telefonlar E.164 saklanır, formda `0542 311 58 88` gösterilir. Ayarlar bilgi sayfasının içeriğini kapsar (tanıtım, adres, harita, telefon, WhatsApp, e-posta, saatler, Wi-Fi, alerjen beyanı); diller yeniden yayın gerektirdiği için platform yöneticisinde (D-19), SSS düzenleme içerik yönetiminde (D-23…), ek ücretler (BR-YSL-001) yasal blokla birlikte gösterildiği dilimde. (5) Demo hesapları ekibi değiştiremez (11 §4) | Hesap modeli A'da kayıt yalnız davetle; belirtecin karması sızıntıda bağlantıyı kullanılamaz kılar. Ek ücret alanı sitede gösterilmeden düzenlenirse ziyaretçiye etkisi olmayan bir ayar olurdu |
| K-48 | 2026-11-05 | **Panel temeli (D-18a, REQ-021):** (1) Panelin kök düzeni her istekte üretilir (`connection()` + `instant = false`): önceden üretilmiş bir kabuğun betikleri nonce taşımaz ve panelin nonce'lu CSP'si (11 §8) onları engellerdi. Bedeli: mekân düzeninin `notFound()`'u durum satırı gönderildikten sonra geldiği için panelin 404 sayfası 200 durumuyla çizilir (sayfa oturumlu ve `noindex`; içerik aynı). (2) Better Auth yalnız sunucu eylemlerinden (`auth.api.*`) çağrılır; `/api/auth` ucu yok, mekân alan adında proxy panele dokunmaz ve yeniden yazma kuralı 404 verir. Taban adres isteğin host'undan, izinli listeyle (üretim, `VERCEL_URL`, `VERCEL_BRANCH_URL`): önizleme dağıtımı kendi oturumunu taşır. Better Auth'un kendi hız sınırı yalnız HTTP isteklerinde çalıştığı için giriş sınırları uygulamada (P-09). (3) Demo: rol başına bir hesap (platform yöneticisi; Rakım sahibi, yöneticisi, personeli), giriş ekranında tek dokunuş; parola sunucuda kalır; demo hesapları parola ve iki adımlı doğrulama değiştiremez. (4) BR-YTK-002: canlı platformda (`PLATFORM_DEMO=false`) platform yöneticisi ve sahip ikinci adımı açmadan çalışamaz: sayfalar Hesabım'a yönlendirir, eylemler reddeder. (5) "Siteyi görüntüle" aynı dağıtımın yol önekli önizlemesine (`/m/{mekan}/`) gider; her ortamda doğru sürümü açar. (6) Plan M'den büyük olan D-18'i ikiye böler: D-18a (kök düzen, giriş, 2FA, mekân seçici, pano iskeleti, önizlemede oturum), D-18b (ayarlar, ekip ve davet, parola sıfırlama, işlem geçmişi) | Next.js 16.4 CSP kılavuzu: kısmi ön oluşturma nonce'lu CSP ile uyumsuz; panel zaten dinamik. Kimlik ucunun yalnız platform alan adında kalması plan §8'in "mekân alan adlarında çerez yok" kuralını yönlendirmeyle güvenceye alır |
| K-47 | 2026-11-05 | **Saate göre menü sırası sunucuda (D-17, REQ-020):** menüler sayfa üretilirken o anki saate göre dizilir (açık olanlar önde, her grup mekânın sırasıyla; `orderMenus`), sayfanın önbelleği bir sonraki zaman penceresi başlangıcına ya da bitişine kadar (`secondsToNextBoundary` → `cacheLife.revalidate`). Tarayıcı aynı sırayı korur; ilk boyamadan sonra hiçbir şey yer değiştirmez (D-15'te istemcide sıralama CLS 0,64 vermişti). Sınırdan sonraki ilk ziyaretçi eski sayfayı görür ve tarayıcı sırayı düzeltir; sayfa arkada yenilenir. Üst çubukta "Sabah · bitiş 12:00": Türkçe ek değişken değere eklenmez (KURALLAR C), plandaki "12:00'ye kadar" yerine | Statik sayfa (ADR-0005) ile saatle değişen sıra ancak böyle bağdaşır; istemcide boyamadan önce sıralayan satır içi betik, kategori çubuğunu ve React'in sırasını da yönetmek zorunda kalırdı |
| K-46 | 2026-11-05 | **Rakım konsepti uygulandı (D-14):** (1) Görsel serisi 31 görsel (plan §11.6'daki ~46 yerine): 3 hero, 18 ürün, 4 çekirdek, 6 Keşfet rehberi / köken; 5 ürün bilerek fotoğrafsız (veri kartı, K-23). 114 aday, CDN meta verisiyle asıl boyut, grup temas sayfaları ve rol oranında birlikte inceleme; kayıt `docs/gorsel-kaynaklari.md`. Faz 3'ün öne çıkan görseli (Kalita Wave, koyu kenar bandı) yerine gerçek V60. (2) Yazı tipleri kendi sunucumuzda Türkçe alt kümeyle (`next/font/local`): Schibsted Grotesk 67,7 → 37,9 KB, Plex Mono 12,6 KB; Grotesk'in U+20BA glifi eski lira işareti ₤ gibi çizildiği için alt kümede yok, `₺` fiyatlarda Plex Mono'dan, düz metinde sistem yazı tipinden gelir. Ölçüm: Rakım FCP 1,06 → 0,91 sn, LCP 2,90 → 2,70 sn. (3) Ürün türüne özgü alanlar şemada: çekirdek (bölge, rakım aralığı, işleme, çeşit, notlar, kavrum, ağırlık) ve içecek tarifi (yöntem, doz, su, sıcaklık, süre); temalar Zod'suz okuyucuyla okur. (4) Rakım'ın `en` dili D-15'te açılır: ölçüm sayfası yalnız Türkçe, içerik çevirileri hazır | Görsel sayısı: aynı ışık ve zemin ailesinde 46 görsel stokta yok; fotoğrafsız ürün birinci sınıf olduğu için seriyi bozmak yerine sayı düştü (20 §5.3 seri tutarlılığı). Yazı tipi: K-37'nin işaret ettiği pay |
| K-45 | 2026-11-05 | **Servis çalışanının uygulanışı (ADR-0005 §7, D-13):** (1) `/sw.js` mekânın kendi alan adında tema ağacından üretilir (`servis-calisani` rotası; önbellek adları mekân adı ve yayın commit'iyle); kendi CSP'si yalnız kendi dosyalarına ve görsel CDN'lerine izin verir. (2) Yalnız mekânın alan adlarında kaydolur; yol önekli `/m/` önizlemesinde ve `?mekan=` çerezinde kaydolmaz (ADR'deki `/m/{slug}/` kapsamı uygulanmadı: önizleme misafir yolu değil, platformun kökünü ele geçirme riski var). (3) Sayfa istekleri HTTP önbelleğini atlar (`cache: no-cache`): yerelde menü yanıtındaki `stale-while-revalidate` servis çalışanının `fetch`'ine bayat kopyayı veriyordu (Keşfet görünüm çerezi bozuldu). (4) Kayıt ilk dokunuş / kaydırmada ya da 3 sn sonra; ilk ziyarette sayfa kendini ve yüklediği dosyaları "ısıtma" iletisiyle saklatır. (5) Kayıt ve çevrimdışı not Shell yuvasında: kök düzende ayrı bir istemci parçası ilk yüke bir istek ekledi ve benzetimli LCP'yi 150 ms uzattı (0,93 → 0,91). Rakım'ın ölçüm sayfasında Shell yok; Rakım D-15'te gerçek sayfayla çevrimdışı olur | REQ-017, NFR-06; ölçüm: hızlı menü 206 KB, 12 parça, Lighthouse 0,93 |
| K-44 | 2026-11-05 | **Menü sayfası JS bütçesinin korunması (D-12):** (1) istemci bileşenleri Zod / kayıt şeması içe aktarmaz; dil sabitleri bağımsız `src/platform/tenant/locales.ts`'te. (2) Sayfa yalnız çizdiği yuvaları içe aktarır (`baseInfoSlots`, `baseExploreSlots`); `baseSlots` yalnız hızlı menüde. (3) Panel yuvaları (ürün paneli + yapılandırıcı + ürün bilgisi, Seçtiklerim, süzgeç) `lazySlot` ile ilk kullanımda yüklenir; hızlı menü onları ilk dokunuş, tuş ya da kaydırmada, en geç 2 sn sonra önden yükler. Tema sözleşmesi değişmez: bir yuva tembel ya da hemen yüklenen olabilir. (4) Ölçüm CI'da: `tests/e2e/static-cache.spec.ts` kayıttaki her mekânın sayfalarında ön oluşturmayı (`x-nextjs-prerender`), 227 KB bütçeyi ve şema kodunun yokluğunu denetler (NFR-05'teki `bundle-isolation.spec.ts`'in karşılığı); `pnpm olcum:js <adres> --mekan <ad…>` aynı ölçümü yerelde verir. Lighthouse CI matrisine Sade'nin hızlı menüsü (`ornek`) eklendi | Ölçüm: fikstürün hızlı menüsü 243 KB'tı (bütçe 227); `picks.tsx`'in `RTL_LOCALES` için şemayı içe aktarması 44 KB, `/bilgi` ve `/kesfet`'e taşınan panel kodu 17,6 KB ekliyordu. Sonrası: hızlı menü 205, Keşfet 194, Bilgi 189 KB; Lighthouse mobil hızlı menü 0,90–0,92'den 0,92–0,94'e (benzetimli LCP, LCP'den önce istenen bütün betikleri sayıyor) |
| K-43 | 2026-11-05 | **Neon önizleme dallanması açık; önizleme kendi dalında migration ve tohum çalıştırır** (K-42'nin devamı). Vercel–Neon bağlantısında Preview için dal oluşturma etkin (kullanıcı, panelde). `scripts/vercel-build.mjs` önizlemede iki bağımsız koşul arar: `PREVIEW_DB_BRANCH=true` ve veritabanı sunucusunun parmak izinin (adın kısa SHA-256 özeti) `PRODUCTION_DB_FINGERPRINT`'ten farklı olması; biri eksikse migration ve tohum atlanır. Birleştirilen PR'ın önizleme yayınları silinir; Neon dalı da onlarla silinir | Önizleme, fikstür mekânı da tohumlar: yanlış yapılandırmada üretim veritabanına yazmamalı. Neon ücretsiz planında proje başına en çok 10 dal var |
| K-42 | 2026-11-04 | **Önizleme derlemesi migration ve tohum çalıştırmaz** (`scripts/vercel-build.mjs`): Vercel'de `DATABASE_URL` üretim, önizleme ve geliştirmede aynı Neon veritabanını gösteriyor; migration ve tohum (D-04: yalnızca eksik mekân ve menüyü yazar) yalnızca üretim yayınında çalışır. Neon önizleme dallanması açılınca Preview ortamına `PREVIEW_DB_BRANCH=true` yazılır ve önizleme kendi dalına migration uygular | Bir PR'ın migration'ı birleştirilmeden üretim veritabanına uygulanmamalı. Menü sayfaları D-04'e kadar veritabanı okumadığı için önizleme derlemesi etkilenmez; D-04'ten önce dallanma şart |
| K-41 | 2026-11-04 | **Kiracı erişiminde rol geçişi** (ADR-0004 güncellendi): uygulama tek bağlantı dizesiyle (sahip rol) bağlanır; `withVenue` / `withPlatform` her işlemi `set_config('role', 'app_rw', true)` ve `set_config('app.venue_id', …, true)` ile açar. `app_rw` giriş yapamayan, tablo sahibi olmayan, RLS'yi aşamayan rol; migration'la oluşturulur. `venues` kiracı köküdür: RLS yok, `app_rw` yalnız okur. Kiracı tabloları `src/server/db/tenant/tables/`'ta, uygulamanın paylaşılan şemasında değil; ESLint başka yerden içe aktarmayı engeller | `app_rw`'yi parolalı giriş rolü yapmak ikinci bir gizli bilgi ve ortam değişkeni ister; Neon dalları ve Vercel ortamları arasında yönetimi zor. İşlem kapsamlı rol geçişi havuzlu bağlantıda güvenli (RSK-09) ve Neon sahip rolünün BYPASSRLS özelliğinden bağımsız |
| K-40 | 2026-11-04 | **K-27 uygulandı (ADR-0006):** menü sayfalarında Lighthouse performans < 0,90 hata, < 0,95 uyarı; FCP > 1,5 sn hata (sert hedef); bütün kategori kapıları üç koşunun ortancasıyla (`median-run`). K-17'nin 0,95 hata eşiği yerine geçti | Dürüst ortanca ölçümle Rakım 0,94–0,95 arasında salınıyor; Lighthouse CI varsayılanı en iyi koşuyu alıyordu (D-01 CI'da 0,93 saklandı). Sert kapı ve 0,95 hedefi korunuyor; ortanca üç ardışık arayüz diliminde ≥ 0,95 kalırsa hata eşiği 0,95'e döner |
| K-39 | 2026-11-04 | **Kiracı çözümleme `proxy.ts` yerine `next.config.ts` `rewrites.beforeFiles` alan adı koşullu kurallarıyla** (ADR-0002 sürüm 2). Kurallar derleme anında `content/mekanlar/*/mekan.ts` kaydından üretilir; `proxy.ts` yalnız `/panel`. Önizlemeden çıkış `?mekan=platform`; ayrılmış mekân adları: platform, panel, api, tema, kartela, www | Next.js 16.4.3 belgesi: proxy yalnız Node.js çalışma ortamında; bütün yollara bağlansa Vercel'de her menü isteği CDN'den önce fonksiyon çağırır. Brifteki öneri (proxy) aynı amaçla, daha hızlı yolla karşılandı |
| K-37 | 2026-11-04 | **RSK-01 Faz 3 ölçümü:** çerçeve tabanı 177 KB gzip; Rakım ölçüm sayfası Lighthouse mobil 0,95 / 0,95 / 0,95 (FCP 1,1 sn, LCP 2,9 sn, TBT 50–100 ms, CLS 0) — K-35 ve K-36'dan sonra. K-17 eşiği (0,95 hata) korunur; pay sıfır olduğu için CI ve Vercel ölçümü 0,95'in altında kalırsa K-27 yolu (ADR + 0,90 hata / 0,95 uyarı) uygulanır. Sonraki pay kaynağı: D-14'te Schibsted Grotesk'in `latin-ext` dosyası (47 KB) yerine yalnızca Türkçe harfleri taşıyan alt küme | Kullanıcı kararı K-27; ölçüm |

**Değişiklik kaydı:**

| Tarih | Sürüm | Değişiklik |
|---|---|---|
| 2026-11-04 | v0.1 | İlk plan |
| 2026-11-04 | v0.2 | Onay: K-19…K-31; Q-01…Q-05 kapandı; akşam takımı ayrı tasarlandı (§11.2); imza hareketleri (§11.7); fotoğrafsız ürün görünümü (§11.8); RSK-01 yolu |
| 2026-11-04 | v0.3 | Faz 3: K-32…K-37; çerçeve tabanı NFR-05'e yazıldı; zengin metin kararı (§10) |
| 2026-11-04 | v0.4 | D-01: K-39 (kiracı çözümleme yeniden yazma kurallarıyla, ADR-0002 v2); REQ-001 ve BR-KRC-004 güncellendi |
| 2026-11-04 | v0.5 | K-40 / ADR-0006: menü sayfası Lighthouse kapısı (K-27 yolu); NFR-03 güncellendi |
