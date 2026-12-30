# Sade yazı tipleri (Türkçe alt küme, K-62)

Sade'nin tek kök düzeni bütün Sade mekânlarına hizmet eder; `next/font` ön yüklemesi modüle bağlı olduğu için her mekâna bütün görünümlerin yazı tiplerini indirirdi. Bu yüzden yazı tipleri burada durur, `src/themes/sade/sade.css` tanımlar, kök düzen yalnızca mekânın görünümüne ve sayfanın diline ait dosyaları ön yükler (`src/themes/sade/fonts.ts`). Mekân alan adlarında `/fonts/` yönlendirmeden muaftır (`src/platform/tenant/rewrites.ts`).

| Dosya | Görünüm | Kaynak | Lisans |
|---|---|---|---|
| `inter-tr.woff2` | `varsayilan` | [google/fonts `ofl/inter/Inter[opsz,wght].ttf`](https://github.com/google/fonts/tree/main/ofl/inter): `opsz` 14'e sabit, ağırlık 400–700 | SIL OFL 1.1 (`OFL-inter.txt`) |
| `plex-sans-tr.woff2` | `tezgah` | [google/fonts `ofl/ibmplexsans/IBMPlexSans[wdth,wght].ttf`](https://github.com/google/fonts/tree/main/ofl/ibmplexsans): `wdth` 100'e sabit, ağırlık 400–600 | SIL OFL 1.1 (`OFL-ibm-plex-sans.txt`) |
| `plex-sans-arabic-regular.woff2`, `-semibold.woff2` | `tezgah`, yalnız Arapça sayfa | [google/fonts `ofl/ibmplexsansarabic`](https://github.com/google/fonts/tree/main/ofl/ibmplexsansarabic) Regular / SemiBold | SIL OFL 1.1 (`OFL-ibm-plex-sans.txt`) |
| `fraunces-tr.woff2`, `playfair-tr.woff2`, `bricolage-tr.woff2`, `barlow-condensed-tr.woff2` | Örnek mekânların başlık yazısı (`display`, K-64); yalnız o mekânda ön yüklenir | google/fonts `ofl/fraunces`, `ofl/playfairdisplay`, `ofl/bricolagegrotesque`, `ofl/barlowcondensed`; aynı `$U` alt kümesi | SIL OFL 1.1 (`OFL-fraunces.txt`, `OFL-playfair.txt`, `OFL-bricolage.txt`, `OFL-barlow.txt`) |

Latin karakterler Rakım'ınkiyle aynı (`src/themes/rakim/fonts/README.md`), `₺` dahil (Inter ve Plex'te doğru çizim). Arapça: temel Arapça harfler, harekeler, Arapça rakamlar ve noktalama, sunum biçimleri B.

Yeniden üretmek (Python, `pip install fonttools brotli`):

```sh
U="U+0020-007E,U+00A0-00FF,U+011E-011F,U+0130-0131,U+015E-015F,U+2009,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+202F,U+2032-2033,U+20BA,U+2192,U+2212"
A="U+0020,U+00A0,U+060C,U+061B,U+061F,U+0621-063A,U+0640-0652,U+0660-066D,U+0670,U+0679,U+067E,U+0686,U+0688,U+0691,U+0698,U+06A4,U+06A9,U+06AF,U+06BA,U+06BE,U+06C1,U+06CC,U+06D2,U+200C-200F,U+FD3E-FD3F,U+FE70-FEFF"
python -m fontTools.varLib.instancer "Inter[opsz,wght].ttf" opsz=14 wght=400:700 -o inter.ttf
python -m fontTools.subset inter.ttf --unicodes="$U" --layout-features='kern,liga,calt,tnum,case,locl' --flavor=woff2 --output-file=inter-tr.woff2
python -m fontTools.varLib.instancer "IBMPlexSans[wdth,wght].ttf" wdth=100 wght=400:600 -o plex.ttf
python -m fontTools.subset plex.ttf --unicodes="$U" --layout-features='kern,liga,calt,tnum,case,locl' --flavor=woff2 --output-file=plex-sans-tr.woff2
python -m fontTools.subset IBMPlexSansArabic-Regular.ttf --unicodes="$A" --layout-features='*' --flavor=woff2 --output-file=plex-sans-arabic-regular.woff2
python -m fontTools.subset IBMPlexSansArabic-SemiBold.ttf --unicodes="$A" --layout-features='*' --flavor=woff2 --output-file=plex-sans-arabic-semibold.woff2
```
