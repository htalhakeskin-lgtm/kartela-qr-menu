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

import { LivarShell } from "./shell";

/**
 * Livar's site follows the fish (plan §11.10): the boat on the strait, a rope of hours from the
 * net to the plate, the ice with the day's prices by the kilo, the calendar of the season and a
 * quay you can reach by sea.
 */
type Shot = "hero" | "sabah" | "kaptan" | "buz" | "tezgah" | "tabak" | "izgara" | "masa";

/** Months a fish is at its best (1–12). */
const SEASON: [string, number[]][] = [
  ["Lüfer|Bluefish", [9, 10, 11, 12, 1]],
  ["Kalkan|Turbot", [2, 3, 4]],
  ["Hamsi|Anchovy", [11, 12, 1, 2]],
  ["İstavrit|Horse mackerel", [10, 11, 12, 1, 2, 3]],
  ["Torik|Large bonito", [9, 10, 11]],
  ["Levrek|Sea bass", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]],
];

function Waves() {
  return (
    <div className="lv-dalga" aria-hidden="true">
      {[0, 1, 2].map((row) => (
        <svg key={row} viewBox="0 0 2400 60" preserveAspectRatio="none" style={{ "--i": row }}>
          <path
            d={`M0 30${Array.from({ length: 12 }, () => "q50-26 100 0t100 0").join("")}V60H0Z`}
          />
        </svg>
      ))}
    </div>
  );
}

export function LivarHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const monthName = (month: number, style: "narrow" | "long") =>
    new Intl.DateTimeFormat(venue.locale, { month: style, timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, month - 1, 1)),
    );
  const rope = [
    [
      "04.00",
      "kaptan",
      t("Ağlar suda|Nets in the water"),
      t(
        "Kavaklı üç kayık boğaz ağzına çıkar.|Three boats from Kavak head for the mouth of the strait.",
      ),
    ],
    [
      "07.30",
      "sabah",
      t("İskeleye dönüş|Back to the quay"),
      t(
        "Kasalar merdivenden çıkar; pazarlık çayla biter.|Crates come up the steps; the haggling ends over tea.",
      ),
    ],
    [
      "11.00",
      "tezgah",
      t("Buza diziliş|Onto the ice"),
      t(
        "Balık temizlenmeden tartılır, etiketi o an yazılır.|Fish is weighed before cleaning and its label written on the spot.",
      ),
    ],
    [
      "12.00",
      "izgara",
      t("Kömür hazır|Coals ready"),
      t("Siz gösterirsiniz, biz pişiririz.|You point, we cook."),
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={LivarShell}
      className="lv-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#buz", label: t("Bugün buzda|On ice today") },
        { to: "#takvim", label: t("Balık takvimi|Fish calendar") },
        { to: "#iskele", label: t("İskele|The quay") },
      ]}
      action={{ to: "#masa", label: t("Masa iste|Book a table") }}
    >
      <section className="lv-kapak">
        <Photo
          image={p("hero")}
          ratio={[16, 9]}
          sizes="136vw"
          priority
          phone={{ ratio: [9, 20], sizes: "115vw" }}
          className="lv-kapak-foto"
        />
        <div className="lv-kapak-yazi">
          <h1>
            {t(
              "Sabah denizde, öğlen buzda, akşam kömürde|At sea by dawn, on ice by noon, over coals by night",
            )}
          </h1>
          <p>
            {t(
              "Rumeli Kavağı iskelesinde balıkçı lokantası. Menüyü biz değil, o sabahki ağ yazar.|A fish house on the Rumeli Kavağı quay. The morning's net writes the menu, not us.",
            )}
          </p>
          <Status venue={venue} />
        </div>
        <Waves />
      </section>

      <section className="lv-halat">
        <h2>{t("Ağdan tabağa sekiz saat|Eight hours from net to plate")}</h2>
        <ol>
          {rope.map(([hour, shot, title, note]) => (
            <li key={hour} data-gir>
              <Photo image={p(shot)} ratio={[4, 3]} sizes="(min-width: 1024px) 38vw, 86vw" />
              <div>
                <span>{hour}</span>
                <h3>{title}</h3>
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="buz" className="lv-buz">
        <Photo
          image={p("buz")}
          ratio={[3, 2]}
          sizes="100vw"
          phone={{ ratio: [3, 7], sizes: "110vw" }}
          className="lv-buz-foto kt-kayan"
        />
        <div className="lv-buz-etiketler">
          <h2>{t("Bugün buzda|On ice today")}</h2>
          <ul>
            {itemsOf(venue, "lufer", "kalkan", "levrek", "cipura", "hamsi-tava", "istavrit").map(
              (item, index) => (
                <li key={item.id} data-gir style={{ "--i": index }}>
                  <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                    <strong>
                      <T text={item.name} page={venue.locale} />
                    </strong>
                    <ItemPrice item={item} />
                    {item.description ? (
                      <span>
                        <T text={item.description} page={venue.locale} />
                      </span>
                    ) : null}
                  </VenueLink>
                </li>
              ),
            )}
          </ul>
        </div>
      </section>

      <section id="takvim" className="lv-takvim">
        <div>
          <h2>{t("Hangi ay, hangi balık|Which month, which fish")}</h2>
          <p>
            {t(
              "Koyu kareler balığın en yağlı ve lezzetli olduğu aylar. Mevsimi bitenin adını tezgâhtan da kaldırırız.|Dark squares are the months a fish is at its best. When the season ends, its name leaves the counter too.",
            )}
          </p>
        </div>
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t("Balık|Fish")}</span>
              </th>
              {Array.from({ length: 12 }, (_, index) => (
                <th key={index} scope="col">
                  <span aria-hidden="true">{monthName(index + 1, "narrow")}</span>
                  <span className="sr-only">{monthName(index + 1, "long")}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SEASON.map(([name, months], row) => (
              <tr key={name}>
                <th scope="row">{t(name)}</th>
                {Array.from({ length: 12 }, (_, index) => (
                  <td
                    key={index}
                    data-gir={months.includes(index + 1) ? "" : undefined}
                    style={{ "--i": index + row }}
                  >
                    {months.includes(index + 1) ? (
                      <span className="sr-only">{t("mevsimi|in season")}</span>
                    ) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="iskele" className="lv-iskele">
        <svg viewBox="0 0 320 150" className="lv-tekne" data-sahne aria-hidden="true">
          <g>
            <path d="M40 88h210l34-20c-4 34-26 52-60 52H78c-22 0-34-12-38-32Z" />
            <path d="M96 88V52h70v36M104 60h24v16h-24ZM136 60h22v16h-22Z" className="lv-kabin" />
            <path d="M186 88V14l44 60" className="lv-direk" />
          </g>
        </svg>
        <div>
          <h2>{t("Tekneyle gelin|Come by boat")}</h2>
          <p>
            {t(
              "İskelede altı metreye kadar iki tekne bağlanır; yaklaşırken arayın, halatınızı alalım. Şehirden geliyorsanız Sarıyer vapuru ve kıyı otobüsü kapıda bırakır.|Two boats of up to six metres can tie up at the quay; call as you approach and we will take your line. From the city, the Sarıyer ferry and the shore bus stop at the door.",
            )}
          </p>
          <p className="lv-konum">
            <bdi dir="ltr">41°10′58″ N, 29°04′29″ E</bdi>
          </p>
          <Contact venue={venue} />
          <Hours venue={venue} className="mt-2" />
        </div>
        <Photo
          image={p("masa")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 34vw, 100vw"
          className="lv-iskele-foto"
        />
      </section>

      <section id="masa" className="lv-masa">
        <Photo
          image={p("tabak")}
          ratio={[6, 7]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="lv-masa-foto"
        />
        <div>
          <h2>{t("Kalabalık gelin|Come in numbers")}</h2>
          <p>
            {t(
              "Yirmi kişiye kadar masa kurar, balığınızı sabahtan ayırırız.|We set tables for up to twenty and put your fish aside in the morning.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t("Livar'da masa istiyorum.|I would like a table at Livar.")}
            fields={[
              { name: "tarih", label: t("Tarih|Date"), type: "date" },
              { name: "saat", label: t("Saat|Time"), type: "time", value: "19:00" },
              {
                name: "kisi",
                label: t("Kaç kişi|People"),
                type: "number",
                min: 1,
                max: 20,
                value: "4",
              },
              {
                name: "balik",
                label: t("Ayrılsın dediğiniz balık|Fish to put aside"),
                type: "text",
              },
            ]}
            submit={t("Masayı iste|Ask for the table")}
            note={requestNote(t)}
          />
          <Questions venue={venue} className="mt-8" />
        </div>
      </section>
    </HomePage>
  );
}
