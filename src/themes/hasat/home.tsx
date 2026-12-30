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

import { HasatShell } from "./shell";

/**
 * Hasat's site reads like a field almanac (plan §11.10): a panorama of olive trees, the week's
 * rows as they stand in the soil, the road the food travels drawn to scale, the slow courses and
 * one long table.
 */
type Shot = "hero" | "zeytinlik" | "suru" | "zeytin" | "kasa" | "fide" | "lahana" | "tabak";

/** A furrow: the plants drawn along it, by kind. */
function Furrow({ kind, count }: { kind: "kok" | "yaprak" | "meyve"; count: number }) {
  return (
    <svg viewBox="0 0 600 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 62Q150 54 300 62T600 62V90H0Z" className="hs-toprak" />
      {Array.from({ length: count }, (_, index) => {
        const x = (600 / count) * (index + 0.5);
        return (
          <g key={x} className="hs-bitki" style={{ "--i": index }}>
            {kind === "kok" ? (
              <>
                <path d={`M${x} 58c-9-18-16-22-20-34M${x} 58V18M${x} 58c9-18 16-22 20-34`} />
                <ellipse cx={x} cy="70" rx="10" ry="12" className="hs-kok" />
              </>
            ) : kind === "yaprak" ? (
              <path
                d={`M${x} 62c-26-4-30-24-22-36 8 4 10 8 12 14 0-14 4-22 10-26 6 4 10 12 10 26 2-6 4-10 12-14 8 12 4 32-22 36Z`}
                className="hs-yaprak"
              />
            ) : (
              <>
                <path d={`M${x} 62V12M${x} 40c-14-2-18-10-20-18M${x} 32c14-2 18-10 20-18`} />
                <circle cx={x - 14} cy="42" r="7" className="hs-meyve" />
                <circle cx={x + 14} cy="36" r="7" className="hs-meyve" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function HasatHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const rows = [
    [
      "kok",
      7,
      t("Pancar, yer elması, kereviz|Beetroot, sunchoke, celeriac"),
      t("Sabah çiyi kalkınca sökülür.|Pulled once the dew has gone."),
    ],
    [
      "yaprak",
      6,
      t("Pırasa, lahana, pazı|Leek, cabbage, chard"),
      t("Dış yaprakları sirkeye, içi ateşe.|Outer leaves to the vinegar, hearts to the fire."),
    ],
    [
      "meyve",
      8,
      t("Ayva, nar, geç domates|Quince, pomegranate, late tomatoes"),
      t(
        "Domates bitince o tabak da menüden iner.|When the tomatoes end, that plate leaves the menu.",
      ),
    ],
  ] as const;
  const road = [
    [0, t("Kendi bahçemiz|Our own garden"), t("Otlar, lahana, kabak|Herbs, cabbage, squash")],
    [
      4,
      t("Yağcılar zeytinliği|The Yağcılar olive grove"),
      t("Erken hasat zeytinyağı|Early-harvest olive oil"),
    ],
    [
      11,
      t("Barbaros mandırası|The Barbaros dairy"),
      t("Keçi peyniri, süzme yoğurt|Goat's cheese, strained yoghurt"),
    ],
    [
      18,
      t("Karaburun kayıkları|The Karaburun boats"),
      t("Levrek ve günün balığı|Sea bass and the day's fish"),
    ],
  ] as const;
  const courses = itemsOf(venue, "firin-pancar", "yer-elmasi", "levrek", "kuzu-incik", "ayva");
  const tasting = itemsOf(venue, "bes-durak")[0];
  return (
    <HomePage
      venue={venue}
      shell={HasatShell}
      className="hs-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#tarla", label: t("Tarlada|The field") },
        { to: "#yol", label: t("Üreticiler|Growers") },
        { to: "#uzun-masa", label: t("Uzun masa|Long table") },
      ]}
      action={{ to: "#uzun-masa", label: t("Yer ayırt|Book") }}
    >
      <section className="hs-kapak">
        <Photo
          image={p("hero")}
          ratio={[9, 4]}
          sizes="100vw"
          priority
          phone={{ ratio: [9, 10], sizes: "112vw" }}
          className="hs-ufuk"
        />
        <div className="hs-kapak-yazi">
          <h1>{t("Menüyü tarla yazar.|The field writes the menu.")}</h1>
          <div>
            <p>
              {t(
                "Urla Yağcılar'da on iki masa. Sabah ne söküldüyse akşam o pişer; liste kısadır, çünkü mevsim kısadır.|Twelve tables in Yağcılar, Urla. What is pulled in the morning is cooked at night; the list is short because the season is.",
              )}
            </p>
            <Status venue={venue} />
            <VenueLink venue={v} to="menu" className="hs-dugme kt-genis">
              {t("Bu haftanın menüsü|This week's menu")}
            </VenueLink>
          </div>
        </div>
      </section>

      <section id="tarla" className="hs-tarla" data-sahne>
        <header>
          <h2>{t("Bu hafta tarlada|In the field this week")}</h2>
          <p>{t("Üç sıra, üç ayrı akşam yemeği.|Three rows, three different dinners.")}</p>
        </header>
        {rows.map(([kind, count, name, note]) => (
          <div key={kind} className="hs-sira" data-gir>
            <Furrow kind={kind} count={count} />
            <h3>{name}</h3>
            <p>{note}</p>
          </div>
        ))}
      </section>

      <section className="hs-gun">
        <Photo
          image={p("fide")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="hs-gun-genis kt-kayan"
        />
        <Photo
          image={p("kasa")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 26vw, 56vw"
          className="hs-gun-dar"
        />
        <p data-gir>
          {t(
            "Fide şubatta toprağa girer, kasa eylülde mutfağa. Arada kalan yedi ay bizim tarifimizdir.|The seedling goes in the ground in February, the crate reaches the kitchen in September. The seven months between are our recipe.",
          )}
        </p>
      </section>

      <section id="yol" className="hs-yol">
        <h2>{t("Tabağın geldiği yol|The road to the plate")}</h2>
        <p>
          {t(
            "En uzak malzememiz on sekiz kilometreden gelir.|Our furthest ingredient travels eighteen kilometres.",
          )}
        </p>
        <ol>
          {road.map(([km, name, what], index) => (
            <li key={km} style={{ "--i": index, "--km": km / 18 }} data-gir>
              <span className="hs-km">
                {km}
                <small> km</small>
              </span>
              <strong>{name}</strong>
              <span>{what}</span>
            </li>
          ))}
        </ol>
        <div className="hs-yol-foto">
          <Photo image={p("zeytinlik")} ratio={[3, 2]} sizes="(min-width: 1024px) 45vw, 100vw" />
          <Photo image={p("zeytin")} ratio={[3, 4]} sizes="(min-width: 1024px) 20vw, 45vw" />
          <Photo image={p("suru")} ratio={[3, 2]} sizes="(min-width: 1024px) 30vw, 55vw" />
        </div>
      </section>

      <section className="hs-durak">
        <Photo
          image={p("tabak")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="hs-durak-foto kt-kayan"
        />
        <div>
          <h2>{t("Beş durak|Five stops")}</h2>
          <p>
            {t(
              "Masaca seçilir, iki buçuk saat sürer. Vejetaryen isterseniz deniz ve ocak durakları değişir.|Chosen by the whole table, two and a half hours. Tell us if you are vegetarian and the sea and hearth stops change.",
            )}{" "}
            {tasting ? (
              <strong>
                {t("Kişi başı|Per person")} <ItemPrice item={tasting} />
              </strong>
            ) : null}
          </p>
          <ol>
            {courses.map((item, index) => (
              <li key={item.id} data-gir style={{ "--i": index }}>
                <h3>
                  <VenueLink
                    venue={v}
                    to={`menu#urun-${item.slug}`}
                    className="inline-flex min-h-11 items-center"
                  >
                    <T text={item.name} page={venue.locale} />
                  </VenueLink>
                </h3>
                {item.description ? (
                  <p>
                    <T text={item.description} page={venue.locale} />
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="uzun-masa" className="hs-masa">
        <div className="hs-masa-cizim" aria-hidden="true" data-sahne>
          {Array.from({ length: 24 }, (_, index) => (
            <span key={index} style={{ "--i": index }} />
          ))}
        </div>
        <div className="hs-masa-yazi">
          <h2>{t("Yirmi dört kişilik tek masa|One table for twenty-four")}</h2>
          <p>
            {t(
              "Ayın son cumartesisi lahana sıralarının yanına uzun masayı kurarız. Herkes yan yana oturur, tabaklar elden ele gezer. Diğer akşamlar için de masanızı buradan isteyin.|On the last Saturday of the month we set the long table beside the cabbage rows. Everyone sits side by side and the plates go round. Ask for a table on any other evening here too.",
            )}
          </p>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("Hasat'ta masa ayırtmak istiyorum.|I would like to book a table at Hasat.")}
          fields={[
            {
              name: "masa",
              label: t("Hangi masa|Which table"),
              type: "select",
              options: [
                t("Akşam masası|Evening table"),
                t("Uzun masa (ayın son cumartesisi)|Long table (last Saturday)"),
              ],
            },
            { name: "tarih", label: t("Tarih|Date"), type: "date" },
            { name: "saat", label: t("Saat|Time"), type: "time", value: "19:30" },
            {
              name: "kisi",
              label: t("Kaç kişi|People"),
              type: "number",
              min: 1,
              max: 24,
              value: "2",
            },
            { name: "not", label: t("Alerji ya da not|Allergy or note"), type: "text" },
          ]}
          submit={t("Masayı iste|Ask for the table")}
          note={requestNote(t)}
        />
      </section>

      <section className="hs-gelis">
        <Photo
          image={p("lahana")}
          ratio={[21, 9]}
          sizes="100vw"
          className="hs-gelis-foto kt-kayan"
        />
        <div>
          <h2>{t("Tarla yolundan geliş|Down the field road")}</h2>
          <p>
            {t(
              "Urla merkezden on dört dakika. Son iki kilometre toprak yoldur; akşam için bir hırka alın.|Fourteen minutes from Urla. The last two kilometres are unpaved; bring a cardigan for the evening.",
            )}
          </p>
          <Contact venue={venue} />
        </div>
        <Hours venue={venue} />
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
