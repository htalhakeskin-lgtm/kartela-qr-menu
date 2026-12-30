import { T } from "@/platform/theme/base/text";
import { RequestForm, VenueLink } from "@/platform/theme/home/client";
import {
  Contact,
  HomePage,
  homePhotos,
  type HomeProps,
  homeVenue,
  ItemPrice,
  itemsOf,
  Photo,
  Questions,
  requestNote,
  sayer,
} from "@/platform/theme/home/parts";

import { RevakShell } from "./shell";

/**
 * Revak's site is a small hotel's (plan §11.10): one arch opens onto Hagia Sophia, the dates come
 * first, and the page walks through the arcade — rooms, court, breakfast, bath, the old city.
 */
type Shot = "hero" | "avlu" | "aksam" | "oda1" | "oda2" | "oda3" | "kahvalti" | "hamam";

export function RevakHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const rooms = [
    [
      "oda1",
      t("Avlu odası|Court room"),
      "18",
      "11",
      t(
        "Penceresi incirin üstüne bakar. En sessizi.|Its window looks over the fig tree. The quietest one.",
      ),
    ],
    [
      "oda2",
      t("Kemer odası|Arch room"),
      "24",
      "6",
      t(
        "Tavanı tonozlu, duvarı 1890'dan kalma tuğla.|A vaulted ceiling and a brick wall from 1890.",
      ),
    ],
    [
      "oda3",
      t("Çatı odası|Roof room"),
      "31",
      "2",
      t(
        "Kendi terası var. Martılara alışmak gerekir.|It has its own terrace. You get used to the gulls.",
      ),
    ],
  ] as const;
  const walks = [
    ["3", t("Binbirdirek Sarnıcı|Binbirdirek Cistern")],
    ["6", t("Sultanahmet Meydanı|Sultanahmet Square")],
    ["8", t("Ayasofya|Hagia Sophia")],
    ["11", t("Kapalıçarşı|The Grand Bazaar")],
    ["15", t("Sirkeci Garı|Sirkeci Station")],
    ["19", t("Galata Köprüsü|Galata Bridge")],
  ] as const;
  const names = rooms.map(([, name]) => name);
  return (
    <HomePage
      venue={venue}
      shell={RevakShell}
      className="rv-ana"
      links={[
        { to: "#odalar", label: t("Odalar|Rooms") },
        { to: "#hamam", label: t("Hamam|Hamam") },
        { to: "#yuru", label: t("Konum|Location") },
        { to: "menu", label: t("Oda servisi|Room service") },
      ]}
      action={{ to: "#tarih", label: t("Oda sor|Ask for a room") }}
    >
      <section className="rv-kapak">
        <h1>{t("Eski şehirde on dokuz oda|Nineteen rooms in the old city")}</h1>
        <div className="rv-kemer rv-kapak-kemer">
          <Photo
            image={p("hero")}
            ratio={[3, 2]}
            sizes="66vw"
            priority
            phone={{ ratio: [5, 6], sizes: "92vw" }}
            className="h-full"
          />
        </div>
        <p>
          {t(
            "Ayasofya'ya sekiz dakika uzakta, bir avlunun çevresinde. Kapı bütün gece açık, resepsiyonda her zaman biri var.|Eight minutes from Hagia Sophia, around a courtyard. The door is open all night and someone is always at the desk.",
          )}
        </p>
      </section>

      <section id="tarih" className="rv-tarih">
        <h2>{t("Ne zaman geliyorsunuz?|When are you coming?")}</h2>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("Revak Otel'de oda soruyorum.|I am asking about a room at Revak Hotel.")}
          fields={[
            { name: "giris", label: t("Giriş|Check-in"), type: "date" },
            { name: "cikis", label: t("Çıkış|Check-out"), type: "date" },
            {
              name: "kisi",
              label: t("Misafir|Guests"),
              type: "number",
              min: 1,
              max: 4,
              value: "2",
            },
            { name: "oda", label: t("Oda|Room"), type: "select", options: names },
          ]}
          submit={t("Müsaitlik sor|Ask for availability")}
          note={requestNote(t)}
        />
      </section>

      <section id="odalar" className="rv-odalar">
        <h2>{t("Odalar|The rooms")}</h2>
        <ul>
          {rooms.map(([shot, name, size, count, note], index) => (
            <li key={shot} data-gir style={{ "--i": index }}>
              <div className="rv-kemer">
                <Photo
                  image={p(shot)}
                  ratio={[3, 4]}
                  sizes="(min-width: 1024px) 34vw, 92vw"
                  className="h-full"
                />
              </div>
              <h3>{name}</h3>
              <p>
                {size} m² · {count} {t("oda|rooms")}
              </p>
              <p>{note}</p>
            </li>
          ))}
        </ul>
        <p>
          {t(
            "Hepsinde: pamuk çarşaf, sessiz klima, 220 cm yatak, kasa, çaydanlık. Kahvaltı fiyata dâhil.|In every one: cotton sheets, quiet air conditioning, a wide bed, a safe and a kettle. Breakfast is included.",
          )}
        </p>
      </section>

      <section className="rv-avlu">
        <Photo
          image={p("avlu")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="rv-avlu-foto"
        />
        <div>
          <h2>{t("Avlu, evin ortası|The courtyard is the middle of the house")}</h2>
          <p>
            {t(
              "Revak, avluyu çeviren üstü kapalı yürüyüştür. Yağmurda ıslanmadan odanıza, yazın güneşe değmeden kahvaltıya gidersiniz.|A revak is the covered walk around a court. It takes you to your room dry in the rain and to breakfast in the shade in summer.",
            )}
          </p>
          <Photo
            image={p("aksam")}
            ratio={[2, 3]}
            sizes="(min-width: 1024px) 22vw, 60vw"
            className="rv-aksam"
          />
        </div>
      </section>

      <section className="rv-tepsi">
        <div>
          <h2>{t("Dokuzu tuşlayın|Dial nine")}</h2>
          <p>
            {t(
              "Mutfak uyumaz. Gece üçte tost, sabah altıda çay; tepsi kapıya gelir, fiyat menüdeki fiyattır.|The kitchen does not sleep. A toastie at three, tea at six; the tray comes to your door at the price on the menu.",
            )}
          </p>
          <ul>
            {itemsOf(
              venue,
              "tepsi-kahvalti",
              "yatakta-kahvalti",
              "kulup",
              "somon",
              "gece-tostu",
              "demlik-cay",
            ).map((item) => (
              <li key={item.id}>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <T text={item.name} page={venue.locale} />
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            ))}
          </ul>
        </div>
        <Photo
          image={p("kahvalti")}
          ratio={[4, 3]}
          sizes="(min-width: 1024px) 54vw, 130vw"
          className="rv-tepsi-foto"
        />
      </section>

      <section id="hamam" className="rv-hamam">
        <Photo
          image={p("hamam")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="rv-hamam-foto kt-kayan"
        />
        <div>
          <h2>{t("Bodrumda sıcak mermer|Warm marble downstairs")}</h2>
          <p>
            {t(
              "Dört kişilik küçük bir hamam. Misafirlerimize bir saat ücretsiz, saatini resepsiyona söyleyin yeter.|A small hamam for four. One hour is free for our guests; just tell the desk when.",
            )}
          </p>
          <dl>
            <div>
              <dt>{t("Kadınlar|Women")}</dt>
              <dd>09:00–14:00</dd>
            </div>
            <div>
              <dt>{t("Erkekler|Men")}</dt>
              <dd>14:00–19:00</dd>
            </div>
            <div>
              <dt>{t("Aileye özel|Private")}</dt>
              <dd>19:00–23:00</dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="yuru" className="rv-yuru">
        <h2>{t("Kapıdan yürüyerek|On foot from the door")}</h2>
        <ol>
          {walks.map(([minutes, name], index) => (
            <li key={name} data-gir style={{ "--i": index }}>
              <span className="rv-kemer">
                <b data-say={minutes}>{minutes}</b>
                {t("dakika|min")}
              </span>
              {name}
            </li>
          ))}
        </ol>
      </section>

      <section className="rv-bilgi">
        <div>
          <h2>{t("Resepsiyon 24 saat|Reception, 24 hours")}</h2>
          <p>
            {t(
              "Giriş 14:00, çıkış 12:00. Erken gelirseniz bavul bizde, çay avluda.|Check in at 14:00, check out at 12:00. If you are early we keep the bags and pour the tea.",
            )}
          </p>
          <Contact venue={venue} className="mt-3" />
        </div>
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
