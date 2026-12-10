# Görsel Kaynakları

> Standart: [20-gorsel-kalite §5.4](standartlar/20-gorsel-kalite.md#54-kayıt), [17 §5](standartlar/17-icerik-ve-demo-verisi.md#5-görseller) · Teslim: kaynağın CDN'i, `src/lib/image-loader.ts` (K-16). Depoya görsel indirilmez.

Kaynağı belirsiz görsel kullanılmaz. Lisans: [Unsplash Lisansı](https://unsplash.com/license) — ticari kullanım serbest, atıf zorunlu değil; "Sponsored" / Unsplash+ görseller kullanılmaz. Fotoğrafçı yine de kaydedilir.

## Rakım (konsept A "Demleme Defteri")

D-14'te seçildi (2026-11-05). Kaynak: `content/mekanlar/rakim/menu.ts` (görsel kaydı veritabanına `media_assets` olarak yazılır, odak noktası dahil).

**Seçim süreci (20 §5):** Unsplash'te 12 sorguyla (filtre, espresso, latte, soğuk, çekirdek, fırın, kahvaltı, Chemex, kahve meyvesi …) 114 aday toplandı; her adayın asıl boyutu CDN'in `fm=json` meta verisinden okundu. Adaylar gruplara göre temas sayfalarında yan yana incelendi (yerel, depoda değil: `docs/tasarim/adaylar/` ve temas sayfası `.gitignore`'da). Seçim ölçütleri plan §11.6: gün ışığı, beyaz / açık taş zemin, net gölge, tepeden ya da 45°; koyu ve "moody" çekimler, logolu paketler, kalp latte art'ı ve insan yüzü elendi; el yalnızca bir görselde (`rehber-v60-dokme`). Seçilen 31 görsel ayrıca rol oranında kırpılarak tek sayfada birlikte incelendi. Köken görselleri (kahve ağacı, yıkama tankı) doğası gereği dış mekân ve yeşil; yalnız Keşfet'te kullanılır, menü satırlarına girmez.

**Elenenler ve nedenleri (örnek):** Faz 3'ün öne çıkan görseli `1521677446241-d182a96ec49f` (Devin Avery) bir Kalita Wave ve sağ kenarında yatay kırpımla kaçılamayan koyu bir bant var; yerine gerçek bir V60 olan Art Rachen'ın görseli geldi. Kurabiye için bulunan aday tarçınlı çörekle aynı görünüyordu; fındıklı kurabiye fotoğrafsız (veri kartı).

Lisans: hepsi [Unsplash Lisansı](https://unsplash.com/license) (Unsplash+ / sponsorlu değil). Rol: hero = tam genişlik (≥ 2400 px), kart = ürün satırı, panel, Keşfet kartı (≥ 1600 px). Odak: `x / y` yüzde, kırpımda korunacak nokta.

| Anahtar | Kimlik (`images.unsplash.com/photo-…`) | Rol ve kullanım | Kaynak sayfa | Fotoğrafçı | Asıl boyut | Odak | Alt metin (TR) |
|---|---|---|---|---|---|---|---|
| `gunun-filtresi-v60` | `1620712692753-5b52d9e995f4` | hero · ürün: Günün filtresi · V60 | [Unsplash](https://unsplash.com/photos/white-ceramic-cup-with-brown-liquid-LR_ZHJtlRFE) | Art Rachen | 2562 × 3843 | 45 / 62 | Beyaz V60 demleme hunisindeki kahveye ince ağızlı demlikten su dökülüyor |
| `chemex-iki-kisilik` | `1636836722843-14c97dba94bc` | kart · ürün: Chemex · iki kişilik | [Unsplash](https://unsplash.com/photos/a-beakle-filled-with-liquid-sitting-on-top-of-a-table-n8E3F9CyHow) | Sama Hosseini | 3646 × 4557 | 50 / 60 | Açık mermer üzerinde demlenmiş kahveyle dolu cam Chemex |
| `demlik-kahve` | `1548287914-44c700af2ed5` | kart · ürün: Demlik kahve | [Unsplash](https://unsplash.com/photos/round-white-ceramic-coffee-cup-QYsR7LRu8UM) | Julien Labelle | 5411 × 3608 | 55 / 45 | Beyaz zeminde yukarıdan çekilmiş beyaz fincanda filtre kahve |
| `espresso-fincan` | `1771680739786-9bc9584e332b` | kart · ürün: Espresso | [Unsplash](https://unsplash.com/photos/a-cup-of-coffee-on-a-white-saucer-A9pKF1tFMfw) | Monaz Nazary | 5721 × 3819 | 50 / 50 | Beyaz zeminde krem tabak üzerinde küçük fincanda espresso, yukarıdan |
| `cappuccino-ustten` | `1771623117490-58382d47f882` | kart · ürün: Cappuccino | [Unsplash](https://unsplash.com/photos/a-white-mug-filled-with-coffee-on-a-white-background-fW0kuquE8kQ) | Monaz Nazary | 5701 × 3806 | 50 / 50 | Beyaz zeminde köpüklü cappuccino dolu beyaz fincan, yukarıdan |
| `cortado-cam` | `1610889556528-9a770e32642f` | kart · ürün: Cortado | [Unsplash](https://unsplash.com/photos/clear-glass-cup-on-saucer-xKS-1DP4g7A) | Adi Goldstein | 7170 × 4100 | 50 / 55 | Beyaz zeminde tabak üzerinde cam bardakta cortado |
| `flat-white-mermer` | `1587982704600-e5f79d652fe5` | kart · ürün: Flat white | [Unsplash](https://unsplash.com/photos/white-ceramic-cup-with-brown-liquid-on-white-ceramic-saucer-1Sphewst6ak) | Coffee with Joshua | 3000 × 2000 | 68 / 55 | Açık mermer masada tabağıyla flat white, süt köpüğünde desen |
| `latte-yaprak` | `1727080409436-356bdc609899` | kart · ürün: Latte | [Unsplash](https://unsplash.com/photos/a-cup-of-coffee-on-a-saucer-on-a-table-2tfFzduVohU) | Polina Kuzovkova | 4328 × 6492 | 45 / 40 | Açık taş masada tabak üzerinde yaprak desenli latte |
| `americano-ustten` | `1493606278519-11aa9f86e40a` | kart · ürün: Americano | [Unsplash](https://unsplash.com/photos/onLbXleIkds) | Isaac Benhesed | 2442 × 1628 | 62 / 55 | Beyaz masada yukarıdan çekilmiş beyaz fincanda sade kahve |
| `espresso-tonik` | `1559496417-e7f25cb247f3` | kart · ürün: Espresso tonik | [Unsplash](https://unsplash.com/photos/clear-drinking-glass-with-coffee-on-top-of-white-table-IhqDpFz7I8Q) | Jarek Ceborski | 4491 × 5614 | 42 / 62 | Beyaz masada yaprak gölgeleri arasında cam bardakta espresso tonik |
| `buzlu-latte` | `1562447457-579fc34967fb` | kart · ürün: Buzlu latte | [Unsplash](https://unsplash.com/photos/iced-coffee-with-milk-pouring-02O1bXB_fgk) | Empreinte | 3207 × 4811 | 55 / 55 | Ahşap altlık üzerinde buzlu kahveye süt dökülüyor |
| `soguk-demleme` | `1517959105821-eaf2591984ca` | kart · ürün: Soğuk demleme | [Unsplash](https://unsplash.com/photos/selective-focus-photo-of-glass-of-brown-liquid-X6aY_j6JD_Y) | Blake Wisz | 7223 × 4804 | 55 / 55 | Palmiye yaprağı gölgesinde cam bardakta buzlu soğuk demleme kahve |
| `kruvasan-tabak` | `1698899720612-dcbf89481ace` | kart · ürün: Tereyağlı kruvasan | [Unsplash](https://unsplash.com/photos/a-croissant-on-a-plate-on-a-wooden-table-PZEQz_37APs) | Sandie Clarke | 5421 × 3614 | 58 / 50 | Açık renk ahşap masada beyaz tabakta tereyağlı kruvasan, yukarıdan |
| `tarcinli-corek` | `1742771737040-ec5f8fb9a9f0` | kart · ürün: Tarçınlı çörek | [Unsplash](https://unsplash.com/photos/a-delicious-cinnamon-roll-on-a-white-plate-KCgVGobIjgc) | aw | 6000 × 4000 | 50 / 50 | Beyaz tabakta üzeri şekerli kremalı tarçınlı çörek |
| `eksi-maya-yumurta` | `1525351484163-7529414344d8` | kart · ürün: Ekşi mayada yumurta | [Unsplash](https://unsplash.com/photos/bread-with-sunny-side-up-egg-served-on-white-ceramic-plate-FFqNATH27EM) | Ben Kolde | 3456 × 3456 | 50 / 50 | Beyaz kare tabakta ekşi mayalı ekmek üzerinde sahanda yumurta |
| `avokadolu-ekmek` | `1623691752472-a6d33855e5de` | kart · ürün: Avokado ve beyaz peynir | [Unsplash](https://unsplash.com/photos/sliced-tomato-and-green-vegetable-on-white-ceramic-plate-i7oMgm2EWrE) | Fernanda Martinez | 3456 × 5184 | 40 / 45 | Beyaz zeminde avokado, domates ve beyaz peynirli ekmek dilimleri |
| `domatesli-ekmek` | `1621973569279-cd3b5c4bfd43` | kart · ürün: Domates ve labne | [Unsplash](https://unsplash.com/photos/egg-with-tomato-and-green-vegetable-on-white-ceramic-plate-Fsdb3WNK84s) | Karoline Henrique | 8158 × 12223 | 55 / 70 | Beyaz tabaklarda domatesli ve biberli kızarmış ekmek dilimleri |
| `cekirdek-guji` | `1513530176992-0cf39c4cbed4` | kart · ürün: Etiyopya Guji | [Unsplash](https://unsplash.com/photos/brown-coffee-bean-lot-ivP3TYdLvw0) | NordWood Themes | 4929 × 3286 | 50 / 50 | Beyaz zemine dağılmış kavrulmuş kahve çekirdekleri |
| `cekirdek-huila` | `1540965555-ef9a836372ed` | kart · ürün: Kolombiya Huila | [Unsplash](https://unsplash.com/photos/brown-coffee-beans-fjrl9YBYEL0) | Phil Desforges | 2485 × 2485 | 50 / 50 | Beyaz zeminde küçük bir yığın kavrulmuş kahve çekirdeği |
| `cekirdek-nyeri` | `1587049016823-69ef9d68bd44` | kart · ürün: Kenya Nyeri | [Unsplash](https://unsplash.com/photos/brown-coffee-beans-on-white-surface-m7ijvnNGaV0) | Mockup Graphics | 4499 × 4499 | 50 / 50 | Beyaz zeminde yukarıdan kavrulmuş kahve çekirdeği yığını |
| `cekirdek-harman` | `1587734195503-904fca47e0e9` | kart · ürün: Rakım harmanı | [Unsplash](https://unsplash.com/photos/brown-coffee-beans-on-white-ceramic-bowl-lGl3spVIU0g) | Alin Luna | 3024 × 4032 | 70 / 50 | Açık gri zeminde beyaz kâsede kavrulmuş kahve çekirdekleri |
| `kesfet-giris-kahve-agaci` | `1654815439629-5e93cb7f74a1` | hero · Keşfet kapağı: Deniz seviyesinden 2.100 metreye | [Unsplash](https://unsplash.com/photos/a-tree-with-red-berries-wg_9DiU1mSk) | PROJETO CAFÉ GATO-MOURISCO | 5616 × 3744 | 50 / 50 | Gün ışığında olgun kırmızı meyveleriyle bir kahve ağacı |
| `firin-kruvasanlar` | `1498099916438-d96f52d0c7ff` | hero · Keşfet kapağı: Fırın ortağımız: Moda Ekşi Maya | [Unsplash](https://unsplash.com/photos/baked-croissants-93NV4sBJs_M) | Paul Hanaoka | 5472 × 3648 | 45 / 50 | Beyaz tabakta fırından yeni çıkmış kruvasanlar |
| `rehber-v60-filtre` | `1641962710751-390ae8ac104a` | kart · Keşfet kapağı: Kâğıdı ıslatın | [Unsplash](https://unsplash.com/photos/a-white-coffee-pot-filled-with-coffee-on-top-of-a-stove-xpPuaECmYX4) | Yitzhak Rodriguez | 2832 × 4240 | 50 / 50 | Kâğıt filtreli beyaz V60 hunisinde ıslak kahve yatağı, yakından |
| `rehber-v60-ciceklenme` | `1521677633993-721dd3f95c10` | kart · Keşfet kapağı: Çiçeklenmeyi bekleyin | [Unsplash](https://unsplash.com/photos/coffee-on-white-ceramic-mug-rwwMB7kTNes) | Devin Avery | 6240 × 4160 | 50 / 50 | Yukarıdan, terazi üzerindeki demleme hunisinde kabaran kahve |
| `rehber-v60-dokme` | `1586848384751-aa8f7ee302c7` | kart · Keşfet kapağı: Yavaş, daireler çizerek dökün | [Unsplash](https://unsplash.com/photos/white-ceramic-teacup-on-white-ceramic-plate-K20IH6elzn8) | Goran Ivos | 3355 × 4468 | 45 / 60 | Cam fincan üzerindeki V60 hunisine demlikten yavaşça su dökülüyor |
| `rehber-v60-tartim` | `1641962710748-3a97ca77804c` | kart · Keşfet kapağı: Tartın ve süzülmesini bekleyin | [Unsplash](https://unsplash.com/photos/a-coffee-maker-sitting-on-top-of-a-table-next-to-a-cup-of-coffee-vAQzDaz92wE) | Yitzhak Rodriguez | 2832 × 4240 | 50 / 55 | Tezgâhta terazi üzerinde cam sürahili V60, arkada demlik |
| `rehber-chemex` | `1636836724015-62a2ecc5444f` | kart · Keşfet kapağı: Chemex: iki fincan için 30 gram | [Unsplash](https://unsplash.com/photos/a-coffee-pot-filled-with-liquid-on-top-of-a-white-plate-CW0NUGQB014) | Sama Hosseini | 4000 × 6000 | 50 / 65 | Beyaz tabla üzerinde demlenmiş kahveyle dolu Chemex |
| `koken-guji-kiraz` | `1611330556082-0ba06d2780d0` | kart · Keşfet kapağı: Guji: bergamot ve şeftali | [Unsplash](https://unsplash.com/photos/red-and-green-cherry-fruit-fF9LOC5sMOQ) | Andres Hernandez | 4608 × 3456 | 50 / 50 | Dalda kırmızı ve yeşil kahve meyveleri, yakından |
| `koken-huila-agac` | `1654815380393-58f66bdcb8bd` | kart · Keşfet kapağı: Huila: elma ve karamel | [Unsplash](https://unsplash.com/photos/a-tree-with-berries-khKOybgLbDw) | PROJETO CAFÉ GATO-MOURISCO | 4597 × 3065 | 50 / 50 | Bir yamaçta olgun meyveleriyle kahve ağacı dalları |
| `koken-nyeri-yikama` | `1786431851952-8526c4bf7ca7` | kart · Keşfet kapağı: Nyeri: yıkanmış ve parlak | [Unsplash](https://unsplash.com/photos/coffee-cherries-in-wooden-tank-vnhz8fKYGUg) | Faris Ristiansyah | 5152 × 7728 | 50 / 45 | Ahşap su tankında bekleyen kırmızı kahve meyveleri |

Ürünlerin 5'i bilerek fotoğrafsız (yoğurt ve granola, AeroPress, Panama Geisha, fındıklı kurabiye, muzlu kek): fotoğrafsız ürün birinci sınıf durumdur (K-23), tema "veri kartı" çizer.

## Test fikstürü (`content/mekanlar/_ornek/menu.ts`)

Yalnızca yerel ve CI testlerinde; üretim derlemesine girmez (`fixture: true`). Görsel kaydı, fotoğraflı ürün ve hikâye kapağı yollarını sınamak için iki görsel: D-14'e kadar Rakım havuzundaki iki görseli kullanıyordu; Rakım onları aldığında fikstür başka görsellere geçti.

| Anahtar | Kimlik | Kullanım | Kaynak sayfa | Fotoğrafçı | Asıl boyut |
|---|---|---|---|---|---|
| `cortado-cam-bardak` | `1485808191679-5f86510681a2` | ürün: Cortado | [Unsplash](https://unsplash.com/photos/selective-focus-photography-of-latte-in-teacup-jn-HaGWe4yw) | Jeremy Yap | 3696 × 5544 |
| `fincan-sade-kahve` | `1462917882517-e150004895fa` | Keşfet kapağı: Ustanın notu | [Unsplash](https://unsplash.com/photos/coffee-in-white-ceramic-container-GJogrGZxKJE) | Taylor Franz | 6000 × 4000 |

## Kepçe (konsept A "Tezgâh camı", D-39)

Kurgu "az fotoğraflı" (K-23): 45 üründen ikisi fotoğraflı, geri kalanı tezgâh satırı; telefonun ilk ekranındaki baskın görsel ilk Keşfet hikâyesinin kapağıdır (K-62). Kaynak: `content/mekanlar/kepce/menu.ts`.

**Seçim süreci (20 §5):** Unsplash'te beş sorgu (lentil soup, turkish food, bean stew, rice pudding, turkish restaurant); Unsplash+ ve sponsorlu sonuçlar elendi. Aday on görselin asıl boyutu CDN'in `fm=json` meta verisinden okundu, temas sayfasında yan yana incelendi (yerel, depoda değil). Tezgâh / buharlı tencere çekimi aranıp bulunamadı; ocakta buharı tüten fasulye tenceresi hem lokantanın sabahını anlatıyor hem tek başına ilk ekranı taşıyor. Elenenler: kara zeminde baklava tepsileri (sert ışık, tezgâh camına benzemiyor), kâse içinde fasulye-et (yakın kadraj, aynı konu ikinci kez), süslü çiçek çelenkli sütlaç, Gürcü sofrası, logolu tabela. Seri tek ortak tonda değil: üçü de sıcak kırmızı / turuncu yemek, sade zemin; ahşap ve beyaz zemin karışık. Sütlaç ve diğer tatlılar fotoğrafsız kaldı.

| Anahtar | Kimlik (`images.unsplash.com/photo-…`) | Rol ve kullanım | Kaynak sayfa | Fotoğrafçı | Asıl boyut | Odak | Alt metin (TR) |
|---|---|---|---|---|---|---|---|
| `tencere-fasulye` | `1602873520153-ec56ca3c205b` | hero · Keşfet kapağı ve menünün açılış görseli: Sabah altıda ocaklar yanar | [Unsplash](https://unsplash.com/photos/cooked-food-in-black-cooking-pot-6mCyvI55hTY) | P.O.sitive Negative | 4000 × 6000 | 50 / 62 | Ocakta buharı tüten siyah tencerede salçalı fasulye |
| `mercimek-corbasi` | `1605909388460-74ec8b204127` | kart · ürün: Mercimek çorbası | [Unsplash](https://unsplash.com/photos/soup-in-white-ceramic-bowl-KGw62KtHzxA) | Jezebel Rose | 3024 × 3780 | 50 / 45 | Ahşap masada beyaz kâsede maydanozlu mercimek çorbası, yukarıdan |
| `kuru-fasulye` | `1779119867390-c64f66cd02b8` | kart · ürün: Kuru fasulye | [Unsplash](https://unsplash.com/photos/white-beans-in-tomato-sauce-served-in-a-white-bowl-IcSyeAnOj6k) | tommao wang | 3984 × 5976 | 45 / 60 | Beyaz kâsede salçalı suyunda kuru fasulye |

Kapak görseli menüde ve Keşfet'te aynı rolde (hikâye kapağı) iki sayfada görünür; menüdeki, hikâyeye giden bağlantının görselidir.

## Platform vitrini (D-38, K-61)

Platformun kendi mekân sayfalarının telefon ekran görüntüleri; stok görsel değildir, depoda durur (`public/vitrin/{ad}/{640,960}.webp`). Üreten: `node portfolyo/araclar/vitrin.mjs` (yerel sunucu, sabit saat, 390 × 844 @3x). İçlerindeki ürün fotoğrafları yukarıdaki Unsplash kayıtlarıdır.

| Ad | Rol | Sayfa ve saat | Alt metin (TR) |
|---|---|---|---|
| `rakim-gunduz` | hero · platform `/` | Rakım hızlı menü, 10:30 | Rakım'ın telefonda açılan menüsü: öne çıkan V60 fotoğrafı, ürün adları ve fiyatlar |
| `rakim-aksam` | vitrin | Rakım hızlı menü, 21:30, Espresso bölümü | Rakım'ın menüsü akşam takımında: koyu zeminde espresso bölümü, ürün adları, fiyatlar ve küçük fotoğraflar |
| `rakim-kesfet` | vitrin | Rakım Keşfet, 14:00 | Rakım'ın Keşfet sayfası: kahve ağacı fotoğrafı ve "Deniz seviyesinden 2.100 metreye" başlıklı yazı |
| `kepce-tezgah` | vitrin | Kepçe hızlı menü (Sade · tezgâh), salı 12:30, Günün tenceresi | Kepçe Esnaf Lokantası'nın menüsü hazır tema Sade'nin tezgâh görünümünde: krem zeminde günün tencereleri, tam ve yarım porsiyon fiyatı iki sütunda |

D-39'da `ornek-sade` (fikstür mekânın görüntüsü) yerini `kepce-tezgah`'a bıraktı (K-61 madde 3).
