# Yeni mekân eklemek

> REQ-023 · D-21 · İlgili: ADR-0002 (alan adı haritası), ADR-0003 (tema ağaçları), K-50 (panelden kip ve alan adı)

Bir mekân; kayıt dosyası, içerik dosyaları ve bir tema ile yayına girer. Hazır tema **Sade** ile yeni mekân kod yazmadan eklenir. Özel tema isteyen mekân önce kendi temasını alır.

## 1. Mekânı oluşturun

```bash
pnpm mekan:yeni --ad "Kepçe Lokantası" --slug kepce --tur lokanta --tema sade \
  --diller tr,en,ar --alan kepce-lokanta.vercel.app
```

Verilmeyen değerler sorulur:

| Değer | Açıklama |
|---|---|
| `--slug` | Küçük harf, rakam, tire. Mekânın adresi, klasörü ve önbellek etiketi buradan gelir. `platform`, `panel`, `giris`, `hesap` gibi adlar ayrılmıştır. |
| `--tur` | `src/platform/tenant/registry-schema.ts` → `VENUE_KINDS` listesinden. |
| `--diller` | İlki varsayılan dildir. Türkçe her zaman olmalı; Arapça seçilirse sayfa sağdan sola döner. |
| `--alan` | Boş bırakılırsa `{slug}-kartela.vercel.app` önerilir. Ad alınmışsa plan §20'deki K-26 kuralı uygulanır. |

Komut şunları yazar:

- `content/mekanlar/{slug}/`:
  - `mekan.ts` (kayıt),
  - `menu.ts` (bir menü, bir bölüm, bir ürün),
  - `bilgi.ts`,
  - `hikayeler.ts`,
  - `hikayeler/` klasörü.
- Mekânı `content/mekanlar/index.ts` ve `icerik.ts`'e ekler.

Yazmadan önce bütün kaydı şemadan geçirir: aynı slug, aynı alan adı ya da tanınmayan tema varsa durur.

## 2. İçeriği doldurun

- **`menu.ts`:** menüler, bölümler, ürünler, fiyatlar, seçenekler (`src/platform/menu/content.ts` şeması).
  - Yayımlanan her üründe bileşen ve enerji zorunludur (REQ-005, K-24).
  - Fiyat tutarı metin olarak yazılır (`"120"`, `"12,50"`).
- **Görseller:**
  - Unsplash / Pexels adresi, gerçek piksel boyutu, fotoğrafçı ve kaynak sayfası `images`'a yazılır.
  - Her görsel `docs/gorsel-kaynaklari.md`'ye bir satır olarak eklenir.
  - Seçim ölçütleri 20-gorsel-kalite §5'tedir; adayları `pnpm gorsel:kontrol` ile inceleyin.
- **`bilgi.ts`:** tanıtım, adres, saatler, Wi-Fi, SSS, alerjen beyanı.
  - Kurgusal mekânın telefonu geliştiricinin hattıdır.
  - Yayından sonra mekânın sahibi bunları panelde düzenler (Ayarlar).
- **`hikayeler.ts`:** Keşfet hikâyeleri; gövdeler `hikayeler/{slug}.{dil}.md`.

## 3. Yerelde bakın

```bash
pnpm db:seed          # mekânı, ayarlarını ve içeriğini veritabanına yazar
pnpm dev              # http://{slug}.localhost:3020
pnpm check && pnpm test:e2e
```

İçerik veritabanına yalnız menüsü olmayan mekâna yazılır. Dosyayı değiştirdikten sonra yeniden yazmak için `pnpm db:seed --icerik-yenile` kullanın.

## 4. Yayın

1. Değişikliği PR olarak açın. Önizleme kendi Neon dalında tohumlanır; mekân `/m/{slug}/` adresiyle açılır.
2. PR birleşince üretim derlemesi mekânı tohumlar ve alan adı haritasına ekler.
3. Alan adını Vercel'de projeye bağlayın: **Panel → Platform → Mekân yönetimi → mekân → Alan adı ekle**.
   - `VERCEL_API_TOKEN` tanımlıysa panel alan adını kendisi ekler.
   - Tanımlı değilse panelde elle izlenecek adımlar görünür.
4. Mekân sahibini davet edin: **Panel → mekân → Ekip → Ekibe davet**, rol "Sahip".
5. Canlıya almak için: **Mekân yönetimi → Kip: Canlıya al**, ardından yeniden yayın. Robots.txt ve dizine eklenme bir sonraki yayınla açılır (K-50).

## Ana sayfa (isteğe bağlı, K-68)

Yeni mekânda `/` menüyü açar. İşletme ana sayfası eklemek için:

1. Fotoğrafları `content/mekanlar/{slug}/ana-sayfa.ts`'e `defineHome` ile yazın; her birini açıp bakın.
2. Temaya `home.tsx` ve `home.css` ekleyin, `src/app/tema-{tema}/[mekan]/[dil]/ana-sayfa/page.tsx` rotasını açın (örnek: `src/themes/duble`).
3. `mekan.ts`'te `home: true` yazın. `/` ana sayfa, `/menu` menü olur; basılı karekodlar değişmez.
4. `lighthouserc.js`'teki `menuAtRoot` listesinden mekânı çıkarın. Ortak denetimler ana sayfayı kendiliğinden kapsar.

## Ölçüm: Kepçe (D-39, REQ-035)

Kabul ölçütü: hazır temayla yeni bir mekân bir iş gününde yayında. Kepçe Esnaf Lokantası, 2026-12-10, saatler yaklaşıktır (oturum kaydından).

| Adım | Süre | Not |
|---|---|---|
| `pnpm mekan:yeni` (kayıt, içerik iskeleti, listeler) | < 1 dk | Şemadan geçti, ilk denemede |
| Görünüm (Sade `tezgah`: renkler, yazı tipi, iki fiyat sütunu, tepsi hareketi) | ~25 dk | **Bir kerelik tema işi**; sonraki mekân `look: "tezgah"` ya da `varsayilan` yazarak kodsuz kullanır |
| Görsel arama ve seçim (Unsplash, temas sayfası) | ~10 dk | 10 aday, 3 seçildi |
| İçerik: 45 ürün × 3 dil, günün menüsü, bilgi, 2 hikâye | ~15 dk | Dosyadan; panelin CSV içe aktarması (D-33) da kullanılabilirdi |
| Tohum, derleme, 390 / 1440 px inceleme | ~10 dk | |
| Testler (matris kendiliğinden genişledi; mekâna özel e2e) | ~15 dk | Sade'nin tek mekânlı olduğunu varsayan üç birim testi güncellendi |
| PR, CI, birleştirme, yayın | ~45 dk | CI'da Lighthouse iki tur düzeltme istedi (yazı tipi ön yüklemesi, günün menüsü kayması); alan adı 2026-11-04'ten beri bağlı. Vercel birleştirme yayınını başlatmadığı için yayın API'yle başlatıldı |

Kodsuz yol (yalnızca içerik, var olan görünüm): iskelet + içerik + görsel + tohum + inceleme ≈ 40 dk.

## Özel tema

```bash
pnpm tema:yeni --id kepce
```

Sade'yi kopyalar:

- tema modülü: `src/themes/{id}/`,
- rota ağacı: `src/app/tema-{id}/`.

Ardından adları değiştirir ve `THEMES`, ESLint tema sınırları ile `src/themes/meta.ts`'e ekler. Bundan sonra tema kendi tasarımını alır:

- token'lar ve akşam takımı `{id}.css`'te,
- yazı tipi `fonts.ts`'te,
- iskelet: `Opening` (açılış ve imza etkileşimi), `ItemList`, `MenuHeading`, `MenuFrame` yuvalarında,
- yuvalar `slots/`'ta (örnek: `src/themes/duble`, `src/themes/revak`).

Konsept "misafir ilk neyi yapıyor" sorusuyla başlar (plan §11.9'daki on dört örnek). İmza için `tests/e2e/imza.spec.ts`'e bir test, `bundle-isolation.spec.ts`'e temanın işareti eklenir.

Bir tema başka temanın klasöründen içe aktarma yapamaz. Rota girişindeki dosyalar paylaşılan CSS ya da yazı tipi içe aktarmaz (K-35).

Mekânı yeni temaya almak için `mekan.ts`'te `theme: "{id}"` yazın; yeni mekânda da `pnpm mekan:yeni --tema {id}` kullanabilirsiniz.

## Görünüm seçmek ve yeni görünüm eklemek (K-62)

Hazır tema Sade'nin iki görünümü var (`varsayilan`, `tezgah`); `src/themes/sade/looks.ts` içindedir; mekân kaydına `look: "…"` yazmak yeter. Yeni görünüm için: `looks.ts`'e başlık yazısı ve yerleşimi, `look-colors.ts`'e açık ve koyu renkleri yazın, `pnpm sade:gorunum` ile `sade.css`'i üretin, `pnpm test` ile kontrast ve uyum testini koşun.

Kısa içerik dosyası için `content/mekanlar/_yazim.ts` yardımcıları: `yemek`, `icecek`, `alkol`, `boy`, `foto`, `saat`, `sss`. Metin `"Türkçe|English"` biçimindedir. Örnek: `content/mekanlar/merdane/`.
