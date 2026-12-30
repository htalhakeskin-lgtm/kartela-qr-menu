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

import { MerdaneShell } from "./shell";

/**
 * Merdane's site is the pasta box unfolded (plan §11.10): the red front with its die-cut window,
 * the dough that a rolling pin stretches as you scroll, the cooking table from the side panel, the
 * plates, the Sunday class and the bottom with its bars.
 */
type Shot = "hero" | "oklava" | "makine" | "serit" | "yuva" | "tabak" | "catal" | "salon";

export function MerdaneHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const steps = [
    [
      "oklava",
      "05.30",
      t("Yoğrulur|Kneaded"),
      t(
        "Un, yumurta sarısı, bir tutam tuz. Su girmez.|Flour, egg yolk, a pinch of salt. No water.",
      ),
    ],
    [
      "makine",
      "07.00",
      t("Açılır|Rolled"),
      t("Sekiz geçişte ışığı geçirecek kadar incelir.|Eight passes, until light comes through."),
    ],
    [
      "serit",
      "11.00",
      t("Kesilir|Cut"),
      t("Tagliatelle 6 mm, pappardelle 25 mm.|Tagliatelle 6 mm, pappardelle 25 mm."),
    ],
    [
      "hero",
      "11.20",
      t("Unlanır|Dusted"),
      t(
        "Birbirine yapışmasın diye irmik serpilir; siparişiniz gelmeden suya girmez.|Semolina keeps the strands apart; nothing goes into the water before you order.",
      ),
    ],
  ] as const;
  const cooking = [
    ["Tagliatelle", 2],
    ["Pappardelle", 3],
    ["Penne", 4],
    ["Ravioli", 5],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={MerdaneShell}
      className="md-kutu"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#yapim", label: t("Hamurun yolu|How it's made") },
        { to: "#atolye", label: t("Atölye|Class") },
        { to: "#adres", label: t("Adres|Visit") },
      ]}
      action={{ to: "#atolye", label: t("Atölyeye yazıl|Join a class") }}
    >
      <section className="md-on">
        <div className="md-on-yazi">
          <h1>{t("Bu sabah açıldı, bu akşam biter.|Rolled this morning, gone tonight.")}</h1>
          <p>
            {t(
              "Moda'da küçük bir makarna dükkânı. Kesimini, hamurunu ve sosunu siz seçersiniz; biz hâlâ unlu ellerle tartarız.|A small pasta shop in Moda. You choose the shape, the dough and the sauce; we weigh it with flour still on our hands.",
            )}
          </p>
          <div className="md-dugmeler">
            <VenueLink venue={v} to="menu">
              {t("Menüyü aç|Open the menu")}
            </VenueLink>
            <a href="#atolye" className="kt-genis">
              {t("Pazar atölyesi|Sunday class")}
            </a>
          </div>
          <Status venue={venue} className="mt-6" />
        </div>
        <div className="md-pencere">
          <Photo
            image={p("yuva")}
            ratio={[3, 4]}
            sizes="(min-width: 1024px) 40vw, 80vw"
            className="h-full"
            priority
          />
        </div>
        <dl className="md-kunye">
          <div>
            <dt>{t("İçindekiler|Ingredients")}</dt>
            <dd>{t("Un, yumurta, tuz|Flour, egg, salt")}</dd>
          </div>
          <div>
            <dt>{t("Raf ömrü|Shelf life")}</dt>
            <dd>{t("Bugün|Today")}</dd>
          </div>
          <div>
            <dt>{t("Kesim|Shapes")}</dt>
            <dd>{t("Üç kesim, iki hamur|Three shapes, two doughs")}</dd>
          </div>
        </dl>
      </section>

      <section className="md-merdane" aria-label={t("Hamur açılıyor|The dough is rolled")}>
        <div className="md-hamur" aria-hidden="true" />
        <svg className="md-pin" viewBox="0 0 120 420" aria-hidden="true">
          <rect x="48" y="0" width="24" height="70" rx="12" />
          <rect x="20" y="62" width="80" height="296" rx="14" />
          <rect x="48" y="350" width="24" height="70" rx="12" />
          <path d="M38 82v256M52 82v256" stroke="var(--primary)" strokeWidth="2" />
        </svg>
        <p>{t("Bir kilo un, on sekiz yumurta sarısı.|A kilo of flour, eighteen egg yolks.")}</p>
      </section>

      <section id="yapim" className="md-yapim">
        <h2>{t("Hamurun yolu|The way of the dough")}</h2>
        <ol>
          {steps.map(([shot, hour, name, note], index) => (
            <li key={hour} data-gir style={{ "--i": index }}>
              <Photo
                image={p(shot)}
                ratio={[3, 4]}
                sizes="(min-width: 1024px) 22vw, 38vw"
                className="aspect-3/4"
              />
              <p className="md-saat">{hour}</p>
              <h3>{name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="md-yan">
        <div className="md-tablo" data-gir>
          <h2>{t("Pişirme tablosu|Cooking table")}</h2>
          <p>
            {t(
              "100 g taze makarna, bol tuzlu kaynar su|100 g fresh pasta, well-salted boiling water",
            )}
          </p>
          <dl>
            {cooking.map(([name, minutes], index) => (
              <div key={name} style={{ "--i": index, "--dk": minutes / 5 }}>
                <dt>{name}</dt>
                <dd>
                  <span aria-hidden="true" />
                  {minutes} {t("dk|min")}
                </dd>
              </div>
            ))}
          </dl>
          <p>
            {t(
              "Suyundan bir kepçe ayırın, sosu onunla bağlayın.|Save a ladle of the water and bind the sauce with it.",
            )}
          </p>
        </div>
        <div className="md-eve" data-gir>
          <h2>{t("Eve taze makarna|Fresh pasta to take home")}</h2>
          <p>
            {t(
              "Tezgâhtan tartıyla alırsınız, un serpilmiş kutuya koyarız. Buzdolabında iki gün, buzlukta bir ay durur. Yanına bir kavanoz pomodoro isterseniz söyleyin.|Buy it by weight at the counter in a floured box. It keeps two days in the fridge and a month in the freezer. Ask for a jar of pomodoro to go with it.",
            )}
          </p>
          <a
            href={`https://wa.me/${venue.info?.whatsapp?.slice(1) ?? ""}?text=${encodeURIComponent(t("Merhaba, bugün için eve taze makarna ayırtmak istiyorum.|Hello, I would like to reserve fresh pasta to take home today."))}`}
            rel="noopener noreferrer"
          >
            {t("Bugünden ayırt|Reserve from today's batch")}
          </a>
        </div>
      </section>

      <section className="md-sofra">
        <Photo
          image={p("tabak")}
          ratio={[4, 5]}
          sizes="(min-width: 1024px) 38vw, 100vw"
          className="md-sofra-buyuk kt-kayan"
        />
        <div className="md-liste">
          <h2>{t("Sofrada|On the table")}</h2>
          <ul>
            {itemsOf(
              venue,
              "pomodoro",
              "mantarli",
              "dana-ragu",
              "kabakli-ravioli",
              "firin-lazanya",
              "tiramisu",
            ).map((item, index) => (
              <li key={item.id} data-gir style={{ "--i": index }}>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <span className="md-ad">
                    <T text={item.name} page={venue.locale} />
                  </span>
                  <ItemPrice item={item} />
                  {item.description ? (
                    <span className="md-not">
                      <T text={item.description} page={venue.locale} />
                    </span>
                  ) : null}
                </VenueLink>
              </li>
            ))}
          </ul>
        </div>
        <Photo
          image={p("catal")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 20vw, 60vw"
          className="md-sofra-kucuk"
        />
      </section>

      <section id="atolye" className="md-atolye">
        <div>
          <h2>{t("Pazar atölyesi|The Sunday class")}</h2>
          <p>
            {t(
              "Her pazar 10.00'da, dükkân açılmadan sekiz kişiyle masanın başına geçiyoruz. Yoğuruyor, açıyor, kesiyor; öğlen kendi yaptığımız makarnayı yiyoruz.|Every Sunday at 10.00, before we open, eight of us stand round the table. We knead, roll and cut, and at noon we eat what we made.",
            )}
          </p>
          <ul>
            <li>{t("İki buçuk saat|Two and a half hours")}</li>
            <li>{t("Önlük ve merdane bizden|Apron and rolling pin included")}</li>
            <li>{t("On yaşından büyük çocuklar gelebilir|Children over ten are welcome")}</li>
          </ul>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t(
            "Merdane pazar atölyesi için yazıyorum.|I am writing about Merdane's Sunday class.",
          )}
          fields={[
            { name: "tarih", label: t("Pazar günü|Which Sunday"), type: "date" },
            {
              name: "kisi",
              label: t("Kaç kişi|People"),
              type: "number",
              min: 1,
              max: 8,
              value: "2",
            },
            { name: "not", label: t("Alerji ya da not|Allergy or note"), type: "text" },
          ]}
          submit={t("Yer iste|Ask for a place")}
          note={requestNote(t)}
        />
      </section>

      <section id="adres" className="md-dip">
        <Photo
          image={p("salon")}
          ratio={[4, 5]}
          sizes="(min-width: 1024px) 30vw, 100vw"
          className="md-dip-foto"
        />
        <div>
          <h2>{t("Kutunun dibi|The bottom of the box")}</h2>
          <Hours venue={venue} />
          <Contact venue={venue} className="mt-4" />
        </div>
        <div>
          <Questions venue={venue} />
          <svg className="md-barkod" viewBox="0 0 220 60" aria-hidden="true">
            {[
              3, 9, 13, 22, 26, 31, 41, 45, 54, 58, 66, 71, 80, 84, 93, 99, 103, 113, 118, 126, 131,
              139, 144, 153, 158, 162, 171, 177, 186, 190, 199, 204, 212,
            ].map((x, index) => (
              <rect key={x} x={x} width={index % 3 === 0 ? 4 : 2} height="60" />
            ))}
          </svg>
        </div>
      </section>
    </HomePage>
  );
}
