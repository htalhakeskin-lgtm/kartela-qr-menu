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

import { ImbikShell } from "./shell";

/**
 * İmbik's site is the lab before opening (plan §11.10): a rack of tubes filling up, the still that
 * drips as you read, the bar's own periodic table and four drinks written as formulas. Everything
 * shown here is alcohol-free (BR-YSL-004).
 */
type Shot = "mavi" | "masa" | "uzun" | "cesit" | "nar" | "dokum";

export function ImbikHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const elements = [
    ["Nr", t("Nar|Pomegranate"), 1, 1, "a"],
    ["Li", t("Limon|Lemon"), 1, 2, "a"],
    ["Mi", t("Misket limonu|Lime"), 2, 2, "a"],
    ["Gf", t("Greyfurt|Grapefruit"), 1, 3, "a"],
    ["Po", t("Portakal|Orange"), 2, 3, "a"],
    ["Kk", t("Kekik|Thyme"), 3, 3, "b"],
    ["Bi", t("Biberiye|Rosemary"), 4, 3, "b"],
    ["Na", t("Nane|Mint"), 5, 3, "b"],
    ["Sa", t("Salatalık|Cucumber"), 6, 2, "b"],
    ["Rz", t("Rezene|Fennel"), 6, 3, "b"],
    ["Çy", t("Siyah çay|Black tea"), 7, 2, "c"],
    ["Kh", t("Soğuk demleme|Cold brew"), 7, 3, "c"],
    ["Tz", t("Deniz tuzu|Sea salt"), 8, 1, "d"],
    ["Ak", t("Akçaağaç|Maple"), 8, 2, "d"],
    ["To", t("Tonik|Tonic"), 8, 3, "d"],
  ] as const;
  const formulas = [
    ["nar-kekik", ["Nr", "Kk", "Li"]],
    ["isli-cay", ["Çy", "Po", "Ak"]],
    ["salatalik-tuz", ["Sa", "Mi", "Tz"]],
    ["kahve-tonik", ["Kh", "To", "Gf"]],
  ] as const;
  const still = [
    [
      t("Demle|Steep"),
      t("12 saat|12 hours"),
      t("Kekik ve kabuklar soğuk suda bekler.|Thyme and peel wait in cold water."),
    ],
    [t("Isıt|Heat"), "78°", t("Kaynatmadan; koku kaçmasın.|Never boiling, so the scent stays.")],
    [
      t("Soğut|Cool"),
      "4°",
      t("Bakır spiralden geçer, damla damla iner.|Through the copper coil, drop by drop."),
    ],
    [
      t("Karıştır|Mix"),
      t("40 saniye|40 seconds"),
      t("Büyük buz, uzun kaşık, sabır.|Big ice, a long spoon, patience."),
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={ImbikShell}
      className="im-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#imbik", label: t("Düzenek|The still") },
        { to: "#tablo", label: t("İçerik tablosu|Elements") },
        { to: "#atolye", label: t("Atölye|Workshop") },
      ]}
      action={{ to: "#atolye", label: t("Atölyeye yazıl|Join a workshop") }}
    >
      <section className="im-kapak">
        <div className="im-raf">
          {(["uzun", "dokum", "cesit"] as const).map((shot, index) => (
            <div key={shot} className="im-tup" style={{ "--i": index }}>
              <Photo
                image={p(shot)}
                ratio={[1, 2]}
                sizes="(min-width: 1024px) 20vw, 38vw"
                className="im-sivi"
                priority={index === 1}
              />
            </div>
          ))}
        </div>
        <div className="im-kapak-yazi">
          <h1>{t("Akşamı damla damla topluyoruz.|We collect the evening drop by drop.")}</h1>
          <p>
            {t(
              "Galata'da yirmi iki kişilik bar. Şuruplar, demlemeler ve tonikler tezgâhın arkasında damıtılır; bu sayfadaki her şey alkolsüzdür.|A twenty-two seat bar in Galata. Syrups, infusions and tonics are distilled behind the counter; everything on this page is alcohol-free.",
            )}
          </p>
          <div>
            <VenueLink venue={v} to="menu" className="im-dugme kt-genis">
              {t("Menüyü aç|Open the menu")}
            </VenueLink>
            <Status venue={venue} />
          </div>
        </div>
      </section>

      <section id="imbik" className="im-duzenek" data-sahne>
        <h2>{t("Bir damla nasıl olur|How a drop is made")}</h2>
        <svg viewBox="0 0 900 380" aria-hidden="true">
          <path
            className="im-alev"
            d="M130 372c-26-14-20-36-2-52 2 12 10 12 10 24 8-6 8-14 6-22 20 16 22 40-2 50Z"
          />
          <path
            className="im-cam"
            d="M112 70h36v82c40 10 66 42 66 80 0 40-34 66-84 66s-84-26-84-66c0-38 26-70 66-80Z"
          />
          <path
            className="im-dolu"
            d="M54 226c30 12 56-10 84 2s50 6 76-4c2 44-32 74-84 74s-78-30-76-72Z"
          />
          <path className="im-boru" d="M148 84h120c30 0 44 14 60 40l34 52" />
          <rect className="im-cam" x="340" y="150" width="270" height="130" rx="20" />
          <path
            className="im-spiral"
            d="M362 176c30-20 60 80 90 60s-20-90 20-90 0 110 40 100-20-90 20-90 10 100 60 100h40"
          />
          <path className="im-boru" d="M632 256h54c22 0 30 10 30 30v14" />
          {[0, 1, 2].map((drop) => (
            <path
              key={drop}
              className="im-damla"
              style={{ "--i": drop }}
              d="M716 296c-7 10-10 14-10 19a10 10 0 0 0 20 0c0-5-3-9-10-19Z"
            />
          ))}
          <path className="im-cam" d="M660 318h112l-10 56H670Z" />
          <path className="im-dolu" d="M664 342h104l-6 32H670Z" />
          {[110, 140, 165].map((x, index) => (
            <circle
              key={x}
              className="im-kabarcik"
              style={{ "--i": index }}
              cx={x}
              cy="270"
              r={5 + index * 2}
            />
          ))}
        </svg>
        <ol>
          {still.map(([name, measure, note], index) => (
            <li key={name} data-gir style={{ "--i": index }}>
              <span>{measure}</span>
              <h3>{name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="tablo" className="im-tablo">
        <h2>{t("Barın periyodik tablosu|The bar's periodic table")}</h2>
        <ul>
          {elements.map(([symbol, name, column, row, group], index) => (
            <li
              key={symbol}
              className={`im-${group}`}
              style={{ "--s": column, "--r": row, "--i": index, "--gelis": "scale(0.6)" }}
              data-gir
            >
              <span>{index + 1}</span>
              <strong>{symbol}</strong>
              <span>{name}</span>
            </li>
          ))}
        </ul>
        <ol className="im-formul">
          {formulas.map(([slug, parts]) => {
            const item = itemsOf(venue, slug)[0];
            return item ? (
              <li key={slug} data-gir>
                <VenueLink venue={v} to={`menu#urun-${slug}`}>
                  <span className="im-parca" aria-hidden="true">
                    {parts.map((part) => (
                      <b key={part}>{part}</b>
                    ))}
                  </span>
                  <strong>
                    <T text={item.name} page={venue.locale} />
                  </strong>
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            ) : null;
          })}
        </ol>
      </section>

      <section className="im-genis">
        <Photo
          image={p("masa")}
          ratio={[2, 1]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="im-genis-foto kt-kayan"
        />
        <div>
          <h2>{t("Yirmi iki kişi, tek uzun masa|Twenty-two people, one long bench")}</h2>
          <ul>
            <li>{t("18 yaş altını içeri alamıyoruz.|Guests must be 18 or over.")}</li>
            <li>
              {t(
                "Mutfak gece yarısına, zeytin ve badem kapanışa kadar.|The kitchen runs until midnight, olives and almonds until closing.",
              )}
            </li>
            <li>
              {t("Müzik kısık, ışık daha da kısık.|The music is low and the light is lower.")}
            </li>
          </ul>
        </div>
      </section>

      <section id="atolye" className="im-atolye">
        <Photo
          image={p("nar")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 30vw, 100vw"
          className="im-atolye-foto"
        />
        <div>
          <h2>{t("Salı deneyi|The Tuesday experiment")}</h2>
          <p>
            {t(
              "Açılıştan iki saat önce on kişiyle tezgâhın arkasına geçiyoruz. Kendi şurubunuzu damıtıyor, etiketini yazıyor, şişesiyle eve gidiyorsunuz.|Two hours before opening, ten of us step behind the bar. You distil your own syrup, write its label and take the bottle home.",
            )}
          </p>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("İmbik için yazıyorum.|I am writing to İmbik.")}
          fields={[
            {
              name: "konu",
              label: t("Ne için|What for"),
              type: "select",
              options: [
                t("Salı deneyi (16.00)|Tuesday experiment (16.00)"),
                t("Akşam için yer|A place for the evening"),
              ],
            },
            { name: "tarih", label: t("Tarih|Date"), type: "date" },
            {
              name: "kisi",
              label: t("Kaç kişi|People"),
              type: "number",
              min: 1,
              max: 10,
              value: "2",
            },
            { name: "not", label: t("Sevdiğiniz bir koku|A scent you love"), type: "text" },
          ]}
          submit={t("Yer iste|Ask for a place")}
          note={requestNote(t)}
        />
      </section>

      <section id="adres" className="im-adres">
        <div>
          <h2>{t("Damla Sokak, mor kapı|Damla Street, the purple door")}</h2>
          <Hours venue={venue} className="mt-4" />
          <Contact venue={venue} className="mt-4" />
        </div>
        <Questions venue={venue} />
        <Photo
          image={p("mavi")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="im-adres-foto"
        />
      </section>
    </HomePage>
  );
}
