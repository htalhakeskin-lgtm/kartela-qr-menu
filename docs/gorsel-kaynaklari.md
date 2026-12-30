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

## Diğer mekân türleri (D-41…D-54, K-64)

**Seçim süreci (20 §5, 2026-12-30):** Her mekân için Unsplash'te aday toplandı; Unsplash+ ve sponsorlu sonuçlar elendi, adaylar mekân başına temas sayfasında yan yana incelendi. Marka ya da logo görünen, alkollü içki görünen ve menüdeki ürünü yanıltan adaylar elendi (sushi, ocakbaşı, bar, konsept, burger, fırın ve balıkçıda birer aday). İlk satır mekânın açılış görseli ve ilk Keşfet hikâyesinin kapağıdır. Alkollü içkinin görseli yoktur (BR-YSL-004). Kaynak: `content/mekanlar/{mekan}/menu.ts`.

| Mekân | Anahtar | Kimlik (`images.unsplash.com/photo-…`) | Kaynak sayfa | Fotoğrafçı | Asıl boyut | Odak | Alt metin (TR) |
|---|---|---|---|---|---|---|---|
| Merdane Makarna | `hamur-acma` | `1447279506476-3faec8071eee` | [Unsplash](https://unsplash.com/photos/person-sheeting-dough-4nXkhLCrkLo) | Jorge Zapata | 6000 × 4000 | 60 / 45 | Unlu tezgâhta makineden çıkan taze makarnayı tutan el |
| Merdane Makarna | `mantarli-tagliatelle` | `1603570416072-84068a0f1358` | [Unsplash](https://unsplash.com/photos/pasta-dish-on-white-ceramic-plate-h7Bmptisp5o) | Gabriella Clare Marino | 5826 × 3884 | 50 / 50 | Beyaz tabakta mantarlı ve maydanozlu tagliatelle |
| Merdane Makarna | `domatesli-ravioli` | `1778850620699-79ba3ff60bf0` | [Unsplash](https://unsplash.com/photos/ravioli-with-cherry-tomatoes-and-sage-on-a-white-plate-LcoQUymsMLo) | Arne Buss | 4912 × 7360 | 50 / 50 | Kiraz domatesli ve adaçaylı ravioli, beyaz tabakta |
| Hasat | `hasat-kasasi` | `1624668430039-0175a0fbf006` | [Unsplash](https://unsplash.com/photos/harvest-basket-with-tomatoes-and-vegetables-hmoDcZnB7uw) | Zoe Richardson | 4000 × 2667 | 50 / 50 | Tahta hasat kasasında domatesler, bamya ve otlar |
| Hasat | `dana-bonfile` | `1663530761401-15eefb544889` | [Unsplash](https://unsplash.com/photos/chef-pouring-sauce-over-plated-steak-MaWMfm-HCqQ) | Urban Gyllström | 4148 × 4148 | 50 / 60 | Tabaktaki ete kaşıkla sos döken şef, koyu zemin |
| Hasat | `pancar` | `1744028982670-67ca067bedfa` | [Unsplash](https://unsplash.com/photos/freshly-cut-beets-displayed-in-macro-close-up-v-8GWPhPQfI) | Ksenia Pixelesse | 4136 × 2321 | 50 / 50 | Kesilmiş pancarların yakın çekimi |
| Yosun Sushi | `ton-kesimi` | `1711991022613-63df8929f311` | [Unsplash](https://unsplash.com/photos/a-person-cutting-up-a-piece-of-meat-on-a-cutting-board-qLBlMw35508) | blackieshoot | 6000 × 4000 | 60 / 55 | Loş ışıkta ahşap tahtada balık filetosu dilimleyen eller |
| Yosun Sushi | `somon-nigiri` | `1710945301326-d60727e4833a` | [Unsplash](https://unsplash.com/photos/a-person-holding-a-piece-of-sushi-with-chopsticks-WdodX3Giv2w) | Andrey Câmara | 3333 × 2221 | 50 / 50 | Çubukların arasında somon nigiri, siyah zemin |
| Yosun Sushi | `somon-avokado` | `1579584425555-c3ce17fd4351` | [Unsplash](https://unsplash.com/photos/sushi-rolls-with-salmon-and-avocado-Jz4QMhLvGgw) | Derek Duran | 2270 × 4032 | 50 / 65 | Ahşap tahtada somonlu avokadolu rulolar ve soya sosu |
| Yosun Sushi | `nigiri-tabagi` | `1617196034796-73dfa7b1fd56` | [Unsplash](https://unsplash.com/photos/sushi-on-black-square-plate-Dbx6-XZY6Dg) | Mahmoud Fawzy | 6000 × 4000 | 55 / 50 | Siyah uzun tabakta sıralı nigiriler, yukarıdan |
| Perde | `sahne` | `1503095396549-807759245b35` | [Unsplash](https://unsplash.com/photos/silhouette-of-three-performers-on-stage-p6rNTdAPbuk) | Kyle Head | 5096 × 3397 | 50 / 50 | Kırmızı perdenin önünde üç oyuncunun silueti |
| Perde | `kirmizi-perde` | `1514306191717-452ec28c7814` | [Unsplash](https://unsplash.com/photos/red-theater-curtain-WW1jsInXgwM) | Rob Laughter | 5976 × 3989 | 50 / 50 | Kapalı kırmızı tiyatro perdesi |
| Livar Balık | `izgara-balik` | `1644784643137-b9073dd262f6` | [Unsplash](https://unsplash.com/photos/a-fish-and-vegetables-on-a-slate-board-1r0ZjbaQF9I) | Alina Bosakova | 2160 × 2738 | 50 / 45 | Koyu taş üstünde kızarmış bütün balık, sebze ve limon |
| Livar Balık | `kalamar` | `1763467940825-d067fb3baf22` | [Unsplash](https://unsplash.com/photos/pile-of-fried-calamari-served-on-a-dark-plate-K7S_ZeCl9SI) | Julia Fiander | 5470 × 3647 | 50 / 65 | Tabakta kızarmış kalamar |
| Makam Meyhanesi | `haydari` | `1777199264017-84af9308a41f` | [Unsplash](https://unsplash.com/photos/creamy-dip-with-cucumber-dill-and-olive-on-plate-gNWwfcsD4ZQ) | Arne Buss | 5663 × 3776 | 45 / 60 | Beyaz tabakta dereotlu, zeytinli yoğurtlu meze |
| Makam Meyhanesi | `ahtapot` | `1764397514672-63b1a7a79110` | [Unsplash](https://unsplash.com/photos/grilled-octopus-tentacles-with-fresh-green-herbs-FrWT5qiCkWE) | Tomi Saputra | 3376 × 6000 | 50 / 55 | Izgara ahtapot kolu ve taze yeşillik |
| Makam Meyhanesi | `zeytin` | `1708949124687-8de24592d365` | [Unsplash](https://unsplash.com/photos/a-white-plate-filled-with-green-olives-on-a-table-aZemcS3SIm8) | Mustafa akın | 3576 × 2649 | 50 / 50 | Beyaz tabakta yeşil zeytinler |
| Kıvılcım Ocakbaşı | `ocak-basi` | `1730082460730-573793ec7c8f` | [Unsplash](https://unsplash.com/photos/a-person-cooking-food-on-a-grill-with-tongs-iQ7GHpJ6fCw) | Cemrecan Yurtman | 6240 × 4160 | 60 / 50 | Kor hâlindeki kömürün üstünde şişler |
| Kıvılcım Ocakbaşı | `lahmacun` | `1777891257696-29f0d175f236` | [Unsplash](https://unsplash.com/photos/a-round-flatbread-topped-with-seasoned-ground-meat-and-herbs-ueeQYUce-P8) | Husien Bisky | 3840 × 2560 | 45 / 50 | Tahta üstünde dilimlenmiş lahmacun, limon ve maydanoz |
| İmbik | `mor-serinlik` | `1595977514600-72cbc8376c38` | [Unsplash](https://unsplash.com/photos/clear-drinking-glass-with-pink-liquid-and-lemon-1Di03LTniYE) | Paige Ledford | 3648 × 5472 | 50 / 60 | Bar üstünde mor renkli alkolsüz karışım, limon ve nane |
| İmbik | `nar-kekik` | `1595981267035-7b04ca84a82d` | [Unsplash](https://unsplash.com/photos/clear-drinking-glass-with-red-liquid-and-sliced-lemon-R4zSXgDZLEU) | Rirri | 6000 × 4000 | 45 / 55 | Kekik dallı kırmızı içecekler ve kesik limon |
| İmbik | `zeytin` | `1683543121487-b718fa4f8bd1` | [Unsplash](https://unsplash.com/photos/a-bowl-of-olives-with-other-olives-in-the-background-_z9F13chk5U) | engin akyurt | 8944 × 6708 | 55 / 65 | Kâselerde yeşil ve siyah zeytinler |
| Peksimet Fırın | `ekmek-rafi` | `1732565729552-994c6af761e3` | [Unsplash](https://unsplash.com/photos/a-bunch-of-breads-that-are-on-a-rack-UVNguozJOPE) | Maite Paternain | 4160 × 6240 | 60 / 55 | Fırın arabasında soğuyan ekşi mayalı ekmekler |
| Peksimet Fırın | `kruvasan` | `1763207291707-e2cf471ed72b` | [Unsplash](https://unsplash.com/photos/a-pile-of-freshly-baked-croissants-on-a-wooden-surface-ikkTOvSkdEg) | Richard Bell | 6000 × 4000 | 50 / 50 | Ahşap tahtada üst üste kruvasanlar |
| Peksimet Fırın | `simit` | `1785398606165-4b8f011d70d0` | [Unsplash](https://unsplash.com/photos/freshly-baked-turkish-simit-bagels-covered-in-sesame-seeds-hq9cnzbpoYQ) | Yasin Onus | 5519 × 3680 | 50 / 60 | Yan yana dizilmiş susamlı simitler |
| Peksimet Fırın | `tarcinli-corek` | `1686207855146-c3ffe2166d40` | [Unsplash](https://unsplash.com/photos/a-bunch-of-cinnamon-rolls-sitting-on-a-cooling-rack-qm7hrKF6lq0) | Rexi Pratama | 4000 × 6000 | 50 / 55 | Izgara telde şekerli kremalı tarçınlı çörekler |
| Sahanda | `kahvalti-sofrasi` | `1580069491658-8220b0e8722d` | [Unsplash](https://unsplash.com/photos/brown-wooden-round-tray-with-foods-42RAqhGMZW8) | Aram Sabah | 3024 × 4032 | 50 / 45 | Yukarıdan kahvaltı sofrası: sahanda sucuklu yumurta, peynir, zeytin, ekmek |
| Sahanda | `menemen` | `1682622110419-b671026a4536` | [Unsplash](https://unsplash.com/photos/a-skillet-with-eggs-and-tomatoes-on-a-table-aDccXHMCH2c) | Alex Bayev | 3911 × 5867 | 50 / 50 | Tavada domatesli, maydanozlu yumurta |
| Sahanda | `cay` | `1690063860120-3521cead6c1c` | [Unsplash](https://unsplash.com/photos/a-cup-of-tea-sitting-on-top-of-a-white-plate-EIAHFDhbzUY) | Büşra Salkım | 5304 × 7952 | 50 / 65 | Kahvaltı masasında ince belli bardakta çay |
| Duble Burger | `duble-yakin` | `1607013251379-e6eecfffe234` | [Unsplash](https://unsplash.com/photos/double-cheeseburger-with-pickles-pu6b4yIlQF4) | Eiliv Aceron | 4000 × 6000 | 50 / 60 | Turşulu, peyniri akan çift köfteli burger, koyu zemin |
| Duble Burger | `duble` | `1572802419224-296b0aeee0d9` | [Unsplash](https://unsplash.com/photos/double-patty-cheeseburger-jh5XyK4Rr3Y) | amirali mirhashemian | 5022 × 3574 | 50 / 50 | Ahşap tezgâhta susamlı ekmekte çift köfteli burger |
| Duble Burger | `klasik` | `1568901346375-23c9450c58cd` | [Unsplash](https://unsplash.com/photos/burger-with-lettuce-and-tomatoes-sc5sTPMrVfk) | amirali mirhashemian | 4338 × 3604 | 50 / 50 | Marul, domates ve soslu burger |
| Duble Burger | `patates` | `1630384060421-cb20d0e0649d` | [Unsplash](https://unsplash.com/photos/a-basket-of-french-fries-sitting-on-top-of-a-wooden-table-ChXHveqrb28) | Mitchell Luo | 6000 × 4800 | 50 / 70 | Tel sepette patates kızartması |
| Duble Burger | `cilekli-shake` | `1579954115545-a95591f28bfc` | [Unsplash](https://unsplash.com/photos/strawberry-shake-in-clear-drinking-glass-rwBJaJdesGg) | Sebastian Coman Photography | 7596 × 5067 | 50 / 50 | Bardakta çilekli milkshake, yanında çilekler |
| Şezlong | `sahil` | `1557434440-d4d48e6578b5` | [Unsplash](https://unsplash.com/photos/green-chairs-under-umbrellas-on-shore-GhX9SH0bNcc) | Derick McKinney | 2957 × 3944 | 50 / 60 | Beyaz kumda şemsiye altında yeşil şezlonglar, arkada deniz |
| Şezlong | `karpuz` | `1595475207225-428b62bda831` | [Unsplash](https://unsplash.com/photos/sliced-watermelon-with-green-background-euqiHwS38Rw) | Shamblen Studios | 2500 × 2500 | 50 / 50 | Yeşil zeminde dört dilim karpuz |
| Şezlong | `limonata` | `1523677011781-c91d1bbe2f9e` | [Unsplash](https://unsplash.com/photos/sliced-lemon-beside-two-clear-drinking-glasses-_PaXoN4_2s0) | Charity Beth Long | 3731 × 5517 | 45 / 65 | Bardaklarda limonata, önünde limon dilimleri |
| Şezlong | `karides-taco` | `1731090390104-c4df746dba07` | [Unsplash](https://unsplash.com/photos/three-tacos-on-a-plate-on-a-table-YIlXXY1HFeA) | Snappr | 3595 × 2400 | 55 / 55 | Toprak tabakta karidesli tacolar |
| Revak Otel | `yatakta-kahvalti` | `1641924676578-ed2792eb24de` | [Unsplash](https://unsplash.com/photos/a-tray-of-breakfast-on-a-bed-with-white-sheets-gtEzYq0B7-A) | Cory Bjork | 6000 × 4000 | 50 / 60 | Beyaz çarşaflı yatakta hasır tepside kahvaltı |
| Revak Otel | `kulup` | `1676300184084-de35d56a9a70` | [Unsplash](https://unsplash.com/photos/a-white-plate-topped-with-a-cut-in-half-sandwich-and-fries-oBWEb-lAI60) | Orkun Orcan | 5616 × 3744 | 50 / 50 | Beyaz tabakta üçgen kesilmiş kulüp sandviç ve patates |
| Revak Otel | `domates-corbasi` | `1620418025834-f4379baf1de9` | [Unsplash](https://unsplash.com/photos/soup-in-white-ceramic-bowl-x7hMzWxZa78) | Karolina Kołodziejczak | 4000 × 6000 | 45 / 50 | Beyaz kâsede domates çorbası, yanında fesleğen |
| Kökten | `yesil-tabak` | `1772795682257-ccb3ac896e4a` | [Unsplash](https://unsplash.com/photos/a-green-plate-filled-with-falafel-vegetables-and-dips-DLy1kNVad-M) | drawocrown | 7000 × 4669 | 48 / 50 | Yeşil tabakta falafel, kavrulmuş sebze ve soslar |
| Kökten | `kase` | `1512621776951-a57141f2eefd` | [Unsplash](https://unsplash.com/photos/bowl-of-vegetable-salads-IGfIGP5ONV0) | Anna Pelzer | 5184 × 3456 | 50 / 50 | Kâsede avokado, nohut, domates, tatlı patates ve yeşillik |
| Kökten | `avokado-ekmek` | `1783307525039-b92506474dc8` | [Unsplash](https://unsplash.com/photos/smashed-avocado-toast-topped-with-tomatoes-and-chives-AZJw7lyZrO0) | Tabita Princesia | 4000 × 6000 | 50 / 60 | Ekşi mayalı ekmekte ezilmiş avokado ve domates |
| Kökten | `karnabahar` | `1510629954389-c1e0da47d414` | [Unsplash](https://unsplash.com/photos/cauliflower-with-green-vegetable-MRHyv-hHxgk) | Jennifer Schmidt | 3744 × 5616 | 40 / 55 | Tabakta kavrulmuş karnabahar, nohut ve nar |

## Platform vitrini (D-38, K-61)

Platformun kendi mekân sayfalarının telefon ekran görüntüleri; stok görsel değildir, depoda durur (`public/vitrin/{ad}/{640,960}.webp`). Üreten: `node portfolyo/araclar/vitrin.mjs` (yerel sunucu, sabit saat, 390 × 844 @3x). İçlerindeki ürün fotoğrafları yukarıdaki Unsplash kayıtlarıdır.

| Ad | Rol | Sayfa ve saat | Alt metin (TR) |
|---|---|---|---|
| `rakim-gunduz` | hero · platform `/` | Rakım hızlı menü, 10:30 | Rakım'ın telefonda açılan menüsü: öne çıkan V60 fotoğrafı, ürün adları ve fiyatlar |
| `rakim-aksam` | vitrin | Rakım hızlı menü, 21:30, Espresso bölümü | Rakım'ın menüsü akşam takımında: koyu zeminde espresso bölümü, ürün adları, fiyatlar ve küçük fotoğraflar |
| `rakim-kesfet` | vitrin | Rakım Keşfet, 14:00 | Rakım'ın Keşfet sayfası: kahve ağacı fotoğrafı ve "Deniz seviyesinden 2.100 metreye" başlıklı yazı |
| `kepce-tezgah` | vitrin | Kepçe hızlı menü (Sade · tezgâh), salı 12:30, Günün tenceresi | Kepçe Esnaf Lokantası'nın menüsü hazır tema Sade'nin tezgâh görünümünde: krem zeminde günün tencereleri, tam ve yarım porsiyon fiyatı iki sütunda |
| `merdane` … `kokten` (14) | vitrin · "On dört mekân türü daha" | Mekânın hızlı menüsü, 12:30, ilk ekran | Boş: ad ve tür görüntünün altında metin olarak yazar |

D-39'da `ornek-sade` (fikstür mekânın görüntüsü) yerini `kepce-tezgah`'a bıraktı (K-61 madde 3).
