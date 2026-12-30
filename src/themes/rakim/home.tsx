import { T } from "@/platform/theme/base/text";
import { RequestForm, VenueLink } from "@/platform/theme/home/client";
import {
  Contact,
  HomePage,
  homePhotos,
  type HomeProps,
  homeVenue,
  Hours,
  ItemPrice,
  itemsOf,
  Photo,
  Questions,
  requestNote,
  sayer,
  Status,
} from "@/platform/theme/home/parts";

import { RakimShell } from "./slots/shell";

/**
 * Rakım's site is an elevation profile (plan §11.10): three photographs step down the hill, the
 * route from Guji to Moda is drawn to scale, the beans stand at their own height on the shelf.
 */
type Shot = "hero" | "kavurma" | "cekirdek" | "demleme" | "tadim" | "fincan" | "salon";

/** The shelf's ruler, in metres. */
const TOP = 2200;
const BOTTOM = 1000;

export function RakimHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const metres = new Intl.NumberFormat(venue.locale);
  const route = [
    [
      "2100",
      t("Guji|Guji"),
      t(
        "Kiraz elle toplanır, yıkanır, yirmi gün kurur.|Cherries picked by hand, washed, dried for twenty days.",
      ),
    ],
    [
      "2355",
      t("Addis Ababa|Addis Ababa"),
      t("Çuvallanır, örneği uçakla bize gelir.|Bagged; a sample flies to us."),
    ],
    [
      "0",
      t("Cibuti Limanı|Port of Djibouti"),
      t("Gemiye biner. Otuz bir gün deniz.|Loaded aboard. Thirty-one days at sea."),
    ],
    [
      "0",
      t("Ambarlı|Ambarlı"),
      t("Gümrük, tartı, ilk kavurma denemesi.|Customs, scales, the first test roast."),
    ],
    ["25", t("Moda|Moda"), t("Fincanınız.|Your cup.")],
  ] as const;
  const shelf = [
    ["etiyopya-guji", 2075, t("Bergamot, şeftali, bal|Bergamot, peach, honey")],
    ["kenya-nyeri", 1825, t("Frenk üzümü, greyfurt|Blackcurrant, grapefruit")],
    ["kolombiya-huila", 1800, t("Kırmızı elma, karamel|Red apple, caramel")],
    ["rakim-harmani", 1450, t("Kakao, fındık|Cocoa, hazelnut")],
  ] as const;
  const week = [
    [t("Pzt|Mon"), ""],
    [t("Sal|Tue"), t("Filtre kavurma|Filter roast")],
    [t("Çar|Wed"), t("Kargo|Shipping")],
    [t("Per|Thu"), ""],
    [t("Cum|Fri"), t("Espresso kavurma|Espresso roast")],
    [t("Cmt|Sat"), t("Tadım 11:00|Cupping 11:00")],
    [t("Paz|Sun"), t("Dinlenme|Rest")],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={RakimShell}
      className="rk-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#raf", label: t("Çekirdek|Beans") },
        { to: "#tadim", label: t("Tadım|Cupping") },
        { to: "kesfet", label: t("Keşfet|Explore") },
      ]}
      action={{ to: "#tadim", label: t("Tadıma katıl|Join a cupping") }}
    >
      <section className="rk-kapak">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => {
            const s = 1 + i * 0.32;
            return (
              <path
                key={i}
                vectorEffect="non-scaling-stroke"
                transform={`translate(${String(330 - i * 6)} ${String(250 + i * 9)}) scale(${String(s)} ${String(s * 0.86)}) rotate(${String(i * 4)})`}
                d="M-90-20C-80-80-20-96 34-84S118-40 104 14 52 88-8 82-100 44-90-20Z"
              />
            );
          })}
        </svg>
        <h1>{t("Kahve yukarıdan gelir|Coffee comes from above")}</h1>
        <div className="rk-basamak">
          <figure>
            <Photo
              image={p("hero")}
              ratio={[3, 2]}
              sizes="(min-width: 1024px) 48vw, 130vw"
              priority
            />
            <figcaption>{t("Kavurma masası, Moda|The roasting table, Moda")}</figcaption>
          </figure>
          <figure>
            <Photo image={p("kavurma")} ratio={[4, 3]} sizes="(min-width: 1024px) 24vw, 50vw" />
            <figcaption>{t("205 °C, dokuzuncu dakika|205 °C, minute nine")}</figcaption>
          </figure>
          <figure>
            <Photo image={p("cekirdek")} ratio={[3, 4]} sizes="(min-width: 1024px) 20vw, 50vw" />
            <figcaption>{t("Soğutma, dört dakika|Cooling, four minutes")}</figcaption>
          </figure>
        </div>
        <div className="rk-kapak-yazi">
          <p>
            {t(
              "Yüksekte yavaş büyüyen kirazın çekirdeği sert, kahvesi berraktır. Adımız da buradan gelir: rakım.|Cherries that grow slowly up high give dense beans and a clear cup. Our name means just that: altitude.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section className="rk-yol">
        <h2>{t("Guji'den Moda'ya|From Guji to Moda")}</h2>
        <div className="rk-kesit">
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="rk-dag"
              d="M0 62L45 48 100 40 150 66 200 34 260 20 300 14 345 44 390 90 430 170 470 230 500 280H790L812 268 840 272 870 262 900 274 1000 272V300H0Z"
            />
            <path
              className="rk-cizgi"
              vectorEffect="non-scaling-stroke"
              d="M0 62L45 48 100 40 150 66 200 34 260 20 300 14 345 44 390 90 430 170 470 230 500 280H790L812 268 840 272 870 262 900 274 1000 272"
            />
          </svg>
          <span aria-hidden="true" />
        </div>
        <ol>
          {route.map(([height, place, note]) => (
            <li key={place}>
              <b>
                <span data-say={height}>{metres.format(Number(height))}</span> m
              </b>
              <h3>{place}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="raf" className="rk-raf">
        <h2>{t("Raf, yüksekliğe göre|The shelf, by altitude")}</h2>
        <ul>
          {itemsOf(venue, ...shelf.map(([slug]) => slug)).map((item) => {
            const row = shelf.find(([slug]) => slug === item.slug);
            const height = row?.[1] ?? BOTTOM;
            return (
              <li key={item.id} style={{ "--iner": (TOP - height) / (TOP - BOTTOM) }}>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <span className="rk-metre">{metres.format(height)} m</span>
                  <strong>
                    <T text={item.name} page={venue.locale} />
                  </strong>
                  <span>{row?.[2]}</span>
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rk-hafta">
        <h2>{t("Haftada iki gün kavururuz|We roast twice a week")}</h2>
        <ol>
          {week.map(([day, what], index) => (
            <li key={day} className={index === 1 || index === 4 ? "rk-kavurma" : undefined}>
              <b>{day}</b>
              <span>{what}</span>
            </li>
          ))}
        </ol>
        <p>
          {t(
            "Kavurma gününden sonra çekirdek yedi gün dinlenir; paketin üstünde ikisi de yazar.|Beans rest for seven days after roasting; the bag carries both dates.",
          )}
        </p>
      </section>

      <section id="tadim" className="rk-tadim">
        <Photo
          image={p("tadim")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 62vw, 140vw"
          className="rk-tadim-genis"
        />
        <Photo
          image={p("demleme")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 24vw, 45vw"
          className="rk-tadim-dar"
        />
        <div>
          <h2>{t("Cumartesi, on birde, sekiz kaşık|Saturday at eleven, eight spoons")}</h2>
          <p>
            {t(
              "Beş kahve, yan yana. Kabuk kırılır, höpürdetilir, konuşulur. Bilgi gerekmez; ücretsiz, bir saat.|Five coffees side by side. Break the crust, slurp, talk. No knowledge needed; free, one hour.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t(
              "Rakım'da cumartesi tadımına katılmak istiyorum.|I would like to join a Saturday cupping at Rakım.",
            )}
            fields={[
              { name: "tarih", label: t("Hangi cumartesi|Which Saturday"), type: "date" },
              {
                name: "kisi",
                label: t("Kaç kişi|People"),
                type: "number",
                min: 1,
                max: 4,
                value: "2",
              },
              {
                name: "not",
                label: t("Evde nasıl demliyorsunuz?|How do you brew at home?"),
                type: "text",
              },
            ]}
            submit={t("Kaşığımı ayır|Save me a spoon")}
            note={requestNote(t)}
          />
        </div>
      </section>

      <section className="rk-bar">
        <Photo
          image={p("fincan")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="rk-bar-foto kt-kayan"
        />
        <ul>
          {itemsOf(
            venue,
            "gunun-filtresi",
            "chemex",
            "flat-white",
            "soguk-demleme",
            "kruvasan",
          ).map((item) => (
            <li key={item.id}>
              <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                <T text={item.name} page={venue.locale} />
                <ItemPrice item={item} />
              </VenueLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="rk-dukkan">
        <div>
          <h2>{t("25 metre: Moda|25 metres: Moda")}</h2>
          <p>
            {t(
              "Hafta içi bilgisayar serbest. Cumartesi ve pazar 11:00–16:00 masalar sohbete ayrılır.|Laptops are welcome on weekdays. On Saturday and Sunday, 11:00–16:00, the tables are for talking.",
            )}
          </p>
          <Hours venue={venue} className="mt-4" />
          <Contact venue={venue} className="mt-2" />
        </div>
        <Photo
          image={p("salon")}
          ratio={[4, 3]}
          sizes="(min-width: 1024px) 30vw, 100vw"
          className="rk-dukkan-foto"
        />
        <div>
          <Questions venue={venue} />
          <p className="rk-toptan">
            {t(
              "Kafeniz mi var? Haftalık kavurma, değirmen ayarı ve barista eğitimiyle çekirdek veriyoruz. WhatsApp'tan yazın.|Running a café? We supply beans with a weekly roast, grinder set-up and barista training. Write to us on WhatsApp.",
            )}
          </p>
        </div>
      </section>
    </HomePage>
  );
}
