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

import { DubleShell } from "./shell";

/**
 * Duble's site is one big sign (plan §11.10): the burger stands on the yellow with no frame, falls
 * apart into its layers as you scroll and comes with a stopwatch, because the whole trick takes
 * three minutes.
 */
type Shot = "hero" | "duble" | "patates" | "beyaz" | "soslu";

export function DubleHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const layers = [
    ["ust", t("Susamlı ekmek|Sesame bun"), t("Tereyağında kızarır|Toasted in butter")],
    ["tursu", t("Turşu|Pickles"), t("Kendi kavanozumuz|From our own jar")],
    ["peynir", t("Cheddar|Cheddar"), t("Köfte sacdayken konur|Laid on over the heat")],
    ["kofte", t("90 gram köfte|90 gram patty"), t("Dana döş ve kaburga|Beef brisket and rib")],
    [
      "peynir",
      t("Bir cheddar daha|One more cheddar"),
      t("Yapıştırıcı görevi görür|It is the glue"),
    ],
    ["kofte", t("90 gram köfte daha|Another 90 grams"), t("Adımız buradan gelir|Hence the name")],
    ["sos", t("Ev sosu|House sauce"), t("Tarifi sormayın|Do not ask")],
    ["alt", t("Alt ekmek|Bottom bun"), t("İşin yükü onda|It does all the work")],
  ] as const;
  const clock = [
    ["0", t("Top hâlinde köfte saca düşer.|A ball of beef hits the griddle.")],
    ["8", t("Spatulayla ezilir. Bir kez.|It is smashed flat. Once.")],
    ["90", t("Kenarı dantel olunca çevrilir.|Flipped when the edge turns to lace.")],
    ["180", t("Ekmekte, elinizde.|In the bun, in your hand.")],
  ] as const;
  const burgers = itemsOf(venue, "duble", "klasik", "isli", "cehennem", "tavuk", "nohut-burger");
  return (
    <HomePage
      venue={venue}
      shell={DubleShell}
      className="db-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#katlar", label: t("Katlar|Layers") },
        { to: "#paket", label: t("Gel al|Pick up") },
        { to: "#adres", label: t("Adres|Find us") },
      ]}
      action={{ to: "#paket", label: t("Gel al|Pick up") }}
    >
      <section className="db-kapak">
        <h1>
          <span>{t("İnce köfte|Thin patty")}</span>
          <span>{t("kalın iş|big mess")}</span>
        </h1>
        <Photo
          image={p("beyaz")}
          ratio={[4, 5]}
          sizes="(min-width: 1024px) 60vw, 130vw"
          className="db-burger"
          priority
        />
        <div>
          <p>
            {t(
              "Beşiktaş çarşısında on iki tabure, bir sac. Köfte üç dakikada pişer, sıra genelde o kadar sürmez.|Twelve stools and one griddle in Beşiktaş market. The patty takes three minutes; the queue is usually shorter.",
            )}
          </p>
          <Status venue={venue} />
          <VenueLink venue={v} to="menu" className="db-dugme kt-genis">
            {t("Burgerini kur|Build your burger")}
          </VenueLink>
        </div>
      </section>

      <section id="katlar" className="db-katlar">
        <h2>{t("Sekiz kat, tek lokma|Eight layers, one bite")}</h2>
        <ol>
          {layers.map(([kind, name, note], index) => (
            <li key={index} style={{ "--i": index }}>
              <strong>{name}</strong>
              <span className={`db-kat db-${kind}`} aria-hidden="true" />
              <span>{note}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="db-saniye">
        <h2>{t("Yüz seksen saniye|One hundred and eighty seconds")}</h2>
        <ol>
          {clock.map(([second, note]) => (
            <li key={second}>
              <span data-say={second}>{second}</span>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <Photo
        image={p("soslu")}
        ratio={[2, 1]}
        sizes="(min-width: 1024px) 100vw, 220vw"
        className="db-yakin kt-kayan"
      />

      <section className="db-liste">
        <h2 className="sr-only">{t("Burgerler|Burgers")}</h2>
        <ul>
          {burgers.map((item) => (
            <li key={item.id}>
              <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                <strong>
                  <T text={item.name} page={venue.locale} />
                </strong>
                {item.description ? (
                  <span>
                    <T text={item.description} page={venue.locale} />
                  </span>
                ) : null}
                <ItemPrice item={item} />
              </VenueLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="db-gece">
        <Photo
          image={p("hero")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="db-gece-foto"
        />
        <div>
          <h2>{t("Maç bitti, biz açığız.|The match is over, we are open.")}</h2>
          <p>
            {t(
              "Her gece birde kapatırız. On ikiden sonra gelenlere patates bizden; mutfakta ne kaldıysa o kadar.|We close at one every night. Come after midnight and the fries are on us, as long as they last.",
            )}
          </p>
          <ul>
            <li>{t("Vapurdan 6 dakika|6 minutes from the ferry")}</li>
            <li>{t("Stadyumdan 14 dakika|14 minutes from the stadium")}</li>
            <li>{t("Meydandan 3 dakika|3 minutes from the square")}</li>
          </ul>
        </div>
      </section>

      <section id="paket" className="db-paket">
        <div>
          <h2>{t("Yazın, gelin, alın|Text, walk in, take it")}</h2>
          <p>
            {t(
              "Kuryeyle burger soğur; o yüzden kurye yok. Yazarsanız siz gelince hazır olur, delikli kutuda çıtırlığını on beş dakika korur.|Burgers go cold on a scooter, so we have none. Text us and yours is ready when you arrive; the vented box keeps it crisp for fifteen minutes.",
            )}
          </p>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("Duble'den gel al siparişi.|A pick-up order for Duble.")}
          fields={[
            {
              name: "burger",
              label: t("Burger|Burger"),
              type: "select",
              options: burgers.map((item) => item.name.text),
            },
            {
              name: "adet",
              label: t("Kaç tane|How many"),
              type: "number",
              min: 1,
              max: 20,
              value: "1",
            },
            { name: "saat", label: t("Kaçta alırsınız|Pick-up time"), type: "time" },
            {
              name: "not",
              label: t("Soğansız, ekstra turşu…|No onion, extra pickles…"),
              type: "text",
            },
          ]}
          submit={t("Hazırlayın|Get it ready")}
          note={requestNote(t)}
        />
      </section>

      <section id="adres" className="db-adres">
        <Photo
          image={p("patates")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 34vw, 100vw"
          className="db-adres-foto"
        />
        <div>
          <h2>{t("Sac Sokak 22|22 Sac Street")}</h2>
          <Hours venue={venue} className="mt-4" />
          <Contact venue={venue} className="mt-2" />
          <Questions venue={venue} className="mt-6" />
        </div>
        <Photo
          image={p("duble")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 34vw, 100vw"
          className="db-adres-son"
        />
      </section>
    </HomePage>
  );
}
