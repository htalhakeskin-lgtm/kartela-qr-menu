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

import { MakamShell } from "./shell";

/**
 * Makam's site is strung like an oud (plan §11.10): eleven strings cross the first screen, the
 * week is a page of modes, the meze stand on a tray, the long table fills the width and a whole
 * night can be yours.
 */
type Shot = "hero" | "ud" | "tel" | "sofra" | "eller" | "pencere" | "meze";

/** Strings from the pegs to the bridge; each trembles a little after the one above. */
function Strings({ count, className }: { count: number; className: string }) {
  return (
    <svg
      viewBox={`0 0 1200 ${String(count * 20)}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      data-sahne
    >
      {Array.from({ length: count }, (_, index) => (
        <path
          key={index}
          d={`M0 ${String(index * 20 + 10)}Q600 ${String(index * 20 + 16)} 1200 ${String(index * 20 + 10)}`}
          vectorEffect="non-scaling-stroke"
          strokeWidth={index < 2 ? 2.5 : 1.25}
          style={{ "--i": index }}
        />
      ))}
    </svg>
  );
}

export function MakamHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const week = [
    [
      t("Salı|Tuesday"),
      t("Sessiz sofra|Quiet table"),
      t(
        "Müzik yok, sohbet var. İki kişilik masalar bu akşam rahat eder.|No music, only talk. The best night for tables of two.",
      ),
      null,
    ],
    [
      t("Çarşamba|Wednesday"),
      t("Plak akşamı|Record night"),
      t(
        "Zeki Müren'den Safiye Ayla'ya; iğneyi masalar sırayla koyar.|From Zeki Müren to Safiye Ayla; the tables take turns with the needle.",
      ),
      null,
    ],
    [
      t("Perşembe|Thursday"),
      "Nihavent",
      t(
        "Yumuşak, biraz uzak. Yeni tanışanların makamı.|Soft, a little far away. The mode of people who have just met.",
      ),
      "20.30",
    ],
    [
      t("Cuma|Friday"),
      "Hicaz",
      t("Ayrılık anlatır ama kimse kalkıp gitmez.|It speaks of parting, yet nobody leaves."),
      "20.30",
    ],
    [
      t("Cumartesi|Saturday"),
      "Rast",
      t(
        "Herkesin bildiği şarkılar; son bölüm hep beraber.|Songs everybody knows; the last set is sung together.",
      ),
      "20.30",
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={MakamShell}
      className="mk-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#defter", label: t("Haftanın defteri|This week") },
        { to: "#gece", label: t("Size ayrılan gece|Private nights") },
        { to: "#adres", label: t("Kuzguncuk|Find us") },
      ]}
      action={{ to: "#gece", label: t("Sofra iste|Book a table") }}
    >
      <section className="mk-kapak">
        <Photo
          image={p("ud")}
          ratio={[8, 7]}
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="mk-kapak-foto"
          priority
        />
        <Strings count={11} className="mk-tel mk-kapak-tel" />
        <div>
          <h1>{t("Sofra kurulur, tel gerilir.|The table is laid, the strings are tuned.")}</h1>
          <p>
            {t(
              "Kuzguncuk'ta eski bir ahşap evin altı. On iki meze, bir ızgara, üç akşam fasıl.|The ground floor of an old wooden house in Kuzguncuk. Twelve meze, one grill, music three nights a week.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section id="defter" className="mk-defter">
        <h2>{t("Haftanın defteri|The week's book")}</h2>
        <ol>
          {week.map(([day, mode, note, hour], index) => (
            <li
              key={day}
              data-gir
              style={{ "--i": index }}
              className={hour ? "mk-fasil" : undefined}
            >
              <span className="mk-gun">{day}</span>
              <h3>{mode}</h3>
              <p>{note}</p>
              <span className="mk-saat">{hour}</span>
              {hour ? <Strings count={3} className="mk-tel mk-satir-tel" /> : null}
            </li>
          ))}
        </ol>
        <p>
          {t(
            "Fasıl için ayrıca ücret almıyoruz; saz heyetine su ve alkış yeter.|There is no charge for the music; the players are happy with water and applause.",
          )}
        </p>
      </section>

      <section className="mk-tepsi-bolum">
        <Photo
          image={p("meze")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 40vw, 92vw"
          className="mk-tepsi"
        />
        <div>
          <h2>{t("Tepsi önce masaya gelir|The tray comes first")}</h2>
          <p>
            {t(
              "Kâğıda bakmadan seçin; parmakla göstermek ayıp değildir.|Choose without reading; pointing is not rude here.",
            )}
          </p>
          <ul>
            {itemsOf(
              venue,
              "haydari",
              "fava",
              "topik",
              "patlican-salatasi",
              "cerkez-tavugu",
              "levrek-marin",
              "pacanga",
              "ahtapot",
            ).map((item, index) => (
              <li key={item.id} data-gir style={{ "--i": index % 4 }}>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <span>
                    <T text={item.name} page={venue.locale} />
                  </span>
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            ))}
          </ul>
          <VenueLink venue={v} to="menu" className="mk-dugme">
            {t("Bütün menü|The whole menu")}
          </VenueLink>
        </div>
      </section>

      <section className="mk-uzun">
        <Photo
          image={p("sofra")}
          ratio={[2, 1]}
          sizes="(min-width: 1024px) 100vw, 190vw"
          className="mk-uzun-foto kt-kayan"
        />
        <blockquote data-gir>
          <p>
            {t(
              "Dört kişi geldik, kalkarken on bir kişiydik. Yan masayı hâlâ görüşüyoruz.|We came as four and left as eleven. We still meet the table next to us.",
            )}
          </p>
          <footer>{t("Defterden, 14 Haziran|From the guest book, 14 June")}</footer>
        </blockquote>
      </section>

      <section className="mk-heyet">
        <Photo
          image={p("tel")}
          ratio={[9, 16]}
          sizes="(min-width: 1024px) 26vw, 60vw"
          className="mk-heyet-foto"
        />
        <div>
          <h2>{t("Saz heyeti|The players")}</h2>
          <dl>
            {[
              [t("Ud|Oud"), "Tahsin Bahar"],
              [t("Kanun|Kanun"), "Nermin Soylu"],
              [t("Klarnet|Clarinet"), "Rıza Demircan"],
              [t("Darbuka ve def|Percussion"), "Aylin Kurt"],
            ].map(([role, name], index) => (
              <div key={role} data-gir style={{ "--i": index }}>
                <dt>{role}</dt>
                <dd>{name}</dd>
              </div>
            ))}
          </dl>
          <p>
            {t(
              "İstek parçanızı peçeteye yazın, sıraya koyarız.|Write your request on a napkin and we will put it in the queue.",
            )}
          </p>
        </div>
        <Photo
          image={p("eller")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 30vw, 80vw"
          className="mk-heyet-eller"
        />
      </section>

      <section id="gece" className="mk-gece">
        <div>
          <h2>{t("Size ayrılan gece|A night of your own")}</h2>
          <p>
            {t(
              "Nişan, emeklilik, askerden dönüş. Salı ve çarşamba akşamları evi kapatır, uzun masayı kırk kişiye kadar kurarız; saz heyetini siz isterseniz çağırırız. Küçük sofralar için de aynı formu kullanın.|Engagements, retirements, homecomings. On Tuesdays and Wednesdays we close the house and lay the long table for up to forty; the players come if you ask. Use the same form for a small table too.",
            )}
          </p>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("Makam'da sofra istiyorum.|I would like a table at Makam.")}
          fields={[
            {
              name: "sofra",
              label: t("Nasıl bir sofra|What kind of table"),
              type: "select",
              options: [t("Masa ayırt|A table"), t("Bütün evi kapat|The whole house")],
            },
            { name: "tarih", label: t("Tarih|Date"), type: "date" },
            { name: "saat", label: t("Saat|Time"), type: "time", value: "19:30" },
            {
              name: "kisi",
              label: t("Kaç kişi|People"),
              type: "number",
              min: 1,
              max: 40,
              value: "4",
            },
            {
              name: "istek",
              label: t("İstek parça ya da not|A song request or a note"),
              type: "text",
            },
          ]}
          submit={t("Sofrayı iste|Ask for the table")}
          note={requestNote(t)}
        />
      </section>

      <section id="adres" className="mk-adres">
        <Photo
          image={p("hero")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 34vw, 100vw"
          className="mk-sokak"
        />
        <div>
          <h2>{t("Işığı yanan pencere|The lit window")}</h2>
          <p>
            {t(
              "Kuzguncuk iskelesinden yukarı, dördüncü sokak. Tabelamız küçüktür; cumbada ışık yanıyorsa açığız.|Up from the Kuzguncuk pier, fourth street. Our sign is small; if the bay window is lit, we are open.",
            )}
          </p>
          <Hours venue={venue} className="mt-6" />
          <Contact venue={venue} className="mt-4" />
          <Questions venue={venue} className="mt-6" />
        </div>
        <Photo
          image={p("pencere")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 24vw, 60vw"
          className="mk-pencere"
        />
      </section>
    </HomePage>
  );
}
