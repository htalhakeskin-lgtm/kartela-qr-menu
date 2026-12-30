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

import { PerdeShell } from "./shell";

/**
 * Perde's site is the evening itself (plan §11.10): the curtain parts over the hall, the week's
 * programme stands on the board, three acts slide over each other like flats, the booking is a
 * ticket and the crew rolls by as end credits.
 */
type Shot = "hero" | "tavan" | "koltuk" | "kadife" | "birinci" | "usta" | "masa";

export function PerdeHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const programme = [
    [
      t("Çarşamba|Wednesday"),
      t("Açık prova|Open rehearsal"),
      t(
        "Gelecek ayın tabakları ilk kez sahnede; fikrinizi sorarız.|Next month's plates on stage for the first time; we ask what you think.",
      ),
    ],
    [
      t("Perşembe|Thursday"),
      t("Sessiz film|Silent film"),
      t("Perdede 1920'ler, piyanoda canlı eşlik.|The 1920s on screen, a live piano beneath."),
    ],
    [
      t("Cuma|Friday"),
      t("Üç perde|Three acts"),
      t("Tam program, iki oturum.|The full programme, two sittings."),
    ],
    [
      t("Cumartesi|Saturday"),
      t("Üç perde|Three acts"),
      t(
        "Tam program; antraktta kulis açılır.|The full programme; backstage opens at the interval.",
      ),
    ],
    [
      t("Pazar|Sunday"),
      t("Son gösterim|Last showing"),
      t("Haftanın sevilen tabakları bir kez daha.|The week's favourites once more."),
    ],
  ] as const;
  const acts = [
    {
      shot: "birinci",
      name: t("Birinci perde|Act one"),
      dishes: itemsOf(venue, "suflor", "ilk-replik", "yanlis-kapi"),
      note: t(
        "Işıklar iner. Küçük, hızlı, biraz da yalancı tabaklar.|The lights go down. Small, quick and slightly deceitful plates.",
      ),
    },
    {
      shot: "usta",
      name: t("İkinci perde|Act two"),
      dishes: itemsOf(venue, "basrol", "dublor", "deniz-sahnesi"),
      note: t(
        "Başrol on saat pişer; dublör etsizdir ama fark ettirmez.|The lead cooks for ten hours; the understudy has no meat and does not let on.",
      ),
    },
    {
      shot: "kadife",
      name: t("Üçüncü perde|Act three"),
      dishes: itemsOf(venue, "alkis", "bis"),
      note: t(
        "Küre masada kırılır. Alkış serbesttir.|The sphere is broken at the table. Applause is allowed.",
      ),
    },
  ] as const;
  const crew = [
    [t("Yöneten|Directed by"), "Selin Aras"],
    [t("Mutfak|Kitchen"), "Emre Tunalı, Defne Koru"],
    [t("Tatlı|Pastry"), "Lara Yücel"],
    [t("Işık ve ses|Light and sound"), "Kaan Erbil"],
    [t("Piyano|Piano"), "Nil Serter"],
    [t("Yer gösterici|Ushers"), "Bora, Ece, Mert"],
    [t("Dekor|Set"), t("1952 yapımı Fuaye Sineması|The Fuaye Cinema, built 1952")],
    [t("Ve başrolde|And starring"), t("Siz|You")],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={PerdeShell}
      className="pr-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#program", label: t("Program|Programme") },
        { to: "#bilet", label: t("Bilet|Ticket") },
        { to: "#adres", label: t("Fuaye|Foyer") },
      ]}
      action={{ to: "#bilet", label: t("Bilet iste|Get a ticket") }}
    >
      <section className="pr-sahne">
        <Photo
          image={p("hero")}
          ratio={[4, 3]}
          sizes="100vw"
          priority
          phone={{ ratio: [4, 7], sizes: "120vw" }}
          className="pr-sahne-foto"
        />
        <div className="pr-perde pr-sol" aria-hidden="true" />
        <div className="pr-perde pr-sag" aria-hidden="true" />
        <div className="pr-tente">
          <h1>{t("Bu akşam yemek sahnede|Tonight, dinner takes the stage")}</h1>
          <p>
            {t(
              "Asmalı Mescit'te 1952'den kalma bir sinema. Koltukların yerinde masalar, filmin yerinde üç perdelik bir akşam yemeği var.|A cinema from 1952 in Asmalı Mescit. Tables where the seats were, dinner in three acts where the film was.",
            )}
          </p>
          <div>
            <a href="#bilet" className="kt-genis">
              {t("Bilet iste|Get a ticket")}
            </a>
            <Status venue={venue} />
          </div>
        </div>
      </section>

      <section id="program" className="pr-program">
        <h2>{t("Bu haftanın programı|This week's programme")}</h2>
        <ul>
          {programme.map(([day, title, note], index) => (
            <li key={day} data-gir style={{ "--i": index }}>
              <span>{day}</span>
              <h3>{title}</h3>
              <p>{note}</p>
              <span className="pr-seans">19.30 / 21.45</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="pr-perdeler">
        {acts.map(({ shot, name, dishes, note }) => (
          <section key={shot}>
            <Photo
              image={p(shot)}
              ratio={[4, 5]}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="pr-perde-foto"
            />
            <div>
              <h2>{name}</h2>
              <p>{note}</p>
              <ul>
                {dishes.map((item) => (
                  <li key={item.id}>
                    <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                      <T text={item.name} page={venue.locale} />
                      <ItemPrice item={item} />
                    </VenueLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section id="bilet" className="pr-gise">
        <h2>{t("Gişe|Box office")}</h2>
        <div className="pr-bilet">
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t("Perde için bilet istiyorum.|I would like a ticket for Perde.")}
            fields={[
              { name: "tarih", label: t("Akşam|Evening"), type: "date" },
              {
                name: "seans",
                label: t("Seans|Showing"),
                type: "select",
                options: ["19.30", "21.45"],
              },
              {
                name: "kisi",
                label: t("Kaç koltuk|Seats"),
                type: "number",
                min: 1,
                max: 10,
                value: "2",
              },
              {
                name: "yer",
                label: t("Yer|Place"),
                type: "select",
                options: [
                  t("Parter|Stalls"),
                  t("Balkon|Balcony"),
                  t("Loca (4 kişi)|Box (4 people)"),
                ],
              },
              {
                name: "not",
                label: t("Alerji ya da kutlama|Allergy or celebration"),
                type: "text",
              },
            ]}
            submit={t("Bileti iste|Request the ticket")}
            note={requestNote(t)}
          />
          <p className="pr-kocan" aria-hidden="true">
            <span>{t("Üç perde|Three acts")}</span>
            <strong>{t("Tek akşam|One night")}</strong>
            <span>Asmalı Mescit</span>
          </p>
        </div>
      </section>

      <section className="pr-salon">
        <Photo
          image={p("tavan")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="kt-kayan"
        />
        <Photo image={p("masa")} ratio={[3, 4]} sizes="(min-width: 1024px) 34vw, 70vw" />
        <p data-gir>
          {t(
            "Fuayedeki kırmızı tavanı yaldızıyla bıraktık. Makine dairesi bugün mutfak; projektörün deliğinden tabak uzatırız.|We kept the red ceiling of the foyer, gilding and all. The projection room is the kitchen now, and plates come through the old lens window.",
          )}
        </p>
      </section>

      <section className="pr-jenerik" aria-labelledby="pr-jenerik">
        <Photo
          image={p("koltuk")}
          ratio={[3, 2]}
          sizes="100vw"
          phone={{ ratio: [5, 11], sizes: "105vw" }}
        />
        <div>
          <h2 id="pr-jenerik">{t("Emeği geçenler|The crew")}</h2>
          <dl>
            {crew.map(([role, name]) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd>{name}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="adres" className="pr-fuaye">
        <div>
          <h2>{t("Fuaye|Foyer")}</h2>
          <p>
            {t(
              "Kapı oturumdan yarım saat önce açılır. Paltonuzu vestiyere, telefonunuzu cebinize bırakın.|Doors open half an hour before each showing. Leave your coat at the cloakroom and your phone in your pocket.",
            )}
          </p>
          <Questions venue={venue} className="mt-6" />
        </div>
        <div>
          <Hours venue={venue} />
          <Contact venue={venue} className="mt-4" />
        </div>
      </section>
    </HomePage>
  );
}
