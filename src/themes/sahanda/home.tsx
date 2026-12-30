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

import { EggPan } from "./home-client";
import { SahandaShell } from "./shell";

/**
 * Sahanda's site is a slow morning (plan §11.10): copper pans roll in and settle, the guest sets
 * how the egg is done, jars carry their makers' names and a dotted walk leads from the table to
 * the sea.
 */
type Shot = "hero" | "sofra" | "tabaklar" | "cay" | "sokak" | "tepe" | "iskele";

export function SahandaHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const spread = itemsOf(venue, "serpme")[0];
  const jars = [
    [t("Çiçek balı|Blossom honey"), t("Fatma Hanım|Fatma"), t("Cunda, 9 km|Cunda, 9 km"), 0.78],
    [
      t("Erken hasat yağ|Early-harvest oil"),
      t("Kaya kardeşler|The Kaya brothers"),
      t("Altınova, 14 km|Altınova, 14 km"),
      0.6,
    ],
    [
      t("Vişne reçeli|Sour cherry jam"),
      t("Kendi mutfağımız|Our own kitchen"),
      t("0 km|0 km"),
      0.85,
    ],
    [
      t("Lor|Lor cheese"),
      t("Bağyüzü mandırası|The Bağyüzü dairy"),
      t("Bağyüzü, 11 km|Bağyüzü, 11 km"),
      0.5,
    ],
    [
      t("Kırma zeytin|Cracked olives"),
      t("Hasan Usta|Hasan"),
      t("Mutlu köyü, 17 km|Mutlu, 17 km"),
      0.7,
    ],
  ] as const;
  const walk = [
    [
      "sokak",
      "4",
      t("Rum evlerinin sokağı|The street of Greek houses"),
      t(
        "Kapı tokmaklarına bakın; her biri başka bir el.|Look at the door knockers; each is a different hand.",
      ),
    ],
    [
      "iskele",
      "12",
      t("Balıkçı iskelesi|The fishing pier"),
      t(
        "Dokuzda ağlar yayılır, kediler toplanır.|At nine the nets are spread and the cats arrive.",
      ),
    ],
    [
      "tepe",
      "35",
      t("Şeytan Sofrası yolu|Up towards Şeytan Sofrası"),
      t("Çayın üstüne en iyi gelen yokuş.|The best climb to follow tea."),
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={SahandaShell}
      className="sh-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#yumurta", label: t("Yumurtanız|Your egg") },
        { to: "#yuruyus", label: t("Yürüyüş|The walk") },
        { to: "#sofra", label: t("Sofra ayırt|Book") },
      ]}
      action={{ to: "#sofra", label: t("Sofra ayırt|Book a table") }}
    >
      <section className="sh-kapak">
        <div className="sh-tava">
          <Photo
            image={p("hero")}
            ratio={[1, 1]}
            sizes="(min-width: 1024px) 50vw, 104vw"
            className="sh-yuvarlak"
            priority
          />
        </div>
        <div className="sh-kapak-yazi">
          <h1>{t("Acelesi olan kahvaltı etmesin|Breakfast is not for people in a hurry")}</h1>
          <p>
            {t(
              "Ayvalık'ta taş bir evin avlusu. Yumurta bakır sahanda, çay ocakta, ekmek hep sıcak. Sekizde başlar, öğleden sonra beşte biter.|The courtyard of a stone house in Ayvalık. Eggs in copper pans, tea on the stove, bread always warm. It starts at eight and ends at five.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section id="yumurta" className="sh-yumurta">
        <EggPan
          words={{
            title: t("Yumurtanız nasıl olsun?|How would you like your egg?"),
            label: t("Ocakta kaç dakika|Minutes on the stove"),
            minutes: t("dakika|minutes"),
            stages: [
              [
                t("Akışkan|Runny"),
                t(
                  "Ekmek batırmak için. En çok bu istenir.|For dipping bread. The one most people want.",
                ),
              ],
              [
                t("Kayısı|Jammy"),
                t(
                  "Kenarı tutmuş, ortası hâlâ parlak.|Set at the edge, still glossy in the middle.",
                ),
              ],
              [
                t("Tam pişmiş|Well done"),
                t("Çocuklar ve temkinliler için.|For children and the cautious."),
              ],
            ],
          }}
        />
        <ul>
          {itemsOf(venue, "sucuklu-yumurta", "pastirmali", "menemen", "cilbir", "mihlama").map(
            (item) => (
              <li key={item.id} data-gir>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <T text={item.name} page={venue.locale} />
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            ),
          )}
        </ul>
      </section>

      <section className="sh-serpme">
        <Photo
          image={p("sofra")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 190vw"
          className="sh-serpme-foto kt-kayan"
        />
        <div data-gir>
          <h2>{t("Serpme: masa görünmez|The spread: no table in sight")}</h2>
          <p>
            {t(
              "Yirmi iki küçük tabak, bir büyük sahan, sınırsız çay. En az iki kişi için kurarız; biten tabağı söylemeden tazeleriz.|Twenty-two small plates, one big pan, endless tea. We set it for two or more and refill what runs out without being asked.",
            )}
          </p>
          {spread ? (
            <p className="sh-fiyat">
              <ItemPrice item={spread} /> {t("kişi başı|per person")}
            </p>
          ) : null}
        </div>
      </section>

      <section className="sh-kavanoz">
        <h2>{t("Kavanozların sahipleri|Whose jars these are")}</h2>
        <ul>
          {jars.map(([what, who, where, level], index) => (
            <li key={what} data-gir style={{ "--i": index }}>
              <svg viewBox="0 0 120 160" aria-hidden="true">
                <rect x="24" y="6" width="72" height="20" rx="5" className="sh-kapakcik" />
                <path
                  d="M30 28h60c0 12 16 14 16 32v76c0 12-8 18-18 18H32c-10 0-18-6-18-18V60c0-18 16-20 16-32Z"
                  className="sh-cam"
                />
                <path
                  d={`M18 ${String(150 - 96 * level)}h84V136c0 9-6 14-14 14H32c-8 0-14-5-14-14Z`}
                  className="sh-icerik"
                />
              </svg>
              <h3>{what}</h3>
              <p>{who}</p>
              <p>{where}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="yuruyus" className="sh-yuruyus">
        <h2>{t("Kahvaltıdan sonra|After breakfast")}</h2>
        <svg viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M20 60C220 10 330 210 520 170S760 20 900 190s60 40 110 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ol>
          {walk.map(([shot, minutes, name, note]) => (
            <li key={shot} data-gir>
              <Photo
                image={p(shot)}
                ratio={shot === "sokak" ? [3, 4] : [4, 3]}
                sizes="(min-width: 1024px) 34vw, 92vw"
              />
              <h3>
                <span>
                  {minutes} {t("dk|min")}
                </span>{" "}
                {name}
              </h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="sofra" className="sh-sofra">
        <Photo
          image={p("cay")}
          ratio={[5, 3]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="sh-sofra-foto"
        />
        <div>
          <h2>{t("Kalabalık sofralar|Big tables")}</h2>
          <p>
            {t(
              "Avlu otuz kişi alır. Söz kahvaltısı, sınıf buluşması, bisiklet turu; bir gün önceden yazın, sahanları ona göre dizelim.|The courtyard holds thirty. Family breakfasts, reunions, cycling groups: write a day ahead and we will line up the pans.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t("Sahanda'da sofra istiyorum.|I would like a table at Sahanda.")}
            fields={[
              { name: "tarih", label: t("Tarih|Date"), type: "date" },
              { name: "saat", label: t("Saat|Time"), type: "time", value: "10:00" },
              {
                name: "kisi",
                label: t("Kaç kişi|People"),
                type: "number",
                min: 1,
                max: 30,
                value: "4",
              },
              {
                name: "not",
                label: t("Bebek sandalyesi, alerji, kutlama|High chair, allergy, celebration"),
                type: "text",
              },
            ]}
            submit={t("Sofrayı iste|Ask for the table")}
            note={requestNote(t)}
          />
        </div>
      </section>

      <section className="sh-adres">
        <Photo
          image={p("tabaklar")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 26vw, 100vw"
          className="sh-adres-foto"
        />
        <div>
          <h2>{t("Avlunun kapısı açık|The courtyard door is open")}</h2>
          <Hours venue={venue} className="mt-4" />
          <Contact venue={venue} className="mt-2" />
        </div>
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
