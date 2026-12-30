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

import { SezlongShell } from "./shell";

/**
 * Şezlong's site is one day at the bay (plan §11.10): an awning over the sea, the sun crossing the
 * page as you scroll, what the water measures each month and fourteen beds that cost nothing.
 */
type Shot = "hero" | "kus" | "aksam" | "koy" | "semsiye" | "tekne" | "limon";

/** Average sea temperature off Kaş, January to December (°C). */
const SEA = [17, 16, 17, 18, 21, 24, 27, 28, 27, 25, 21, 19];

export function SezlongHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const month = new Intl.DateTimeFormat(venue.locale, { month: "short", timeZone: "UTC" });
  const day = [
    [
      "09:00",
      t("Su cam gibi|Water like glass"),
      t(
        "Rüzgâr daha uyanmadı. Yüzmeye gelenler bu saati söylemez.|The wind is still asleep. Swimmers keep this hour to themselves.",
      ),
    ],
    [
      "12:00",
      t("Gölgeye çekilin|Into the shade"),
      t("Şemsiyeyi biz çeviririz, siz kıpırdamayın.|We turn the umbrella; you stay where you are."),
    ],
    [
      "15:00",
      t("Karpuz saati|Watermelon hour"),
      t(
        "Buz dolabından çıkar, dilim dilim dolaşır.|Straight from the ice, passed around by the slice.",
      ),
    ],
    [
      "19:00",
      t("Güneş burnun arkasına iner|The sun drops behind the headland"),
      t("Müzik kısılır. Havlusunu toplayan yok.|The music goes down. Nobody packs a towel."),
    ],
  ] as const;
  const boats = [
    ["09:30", t("Tekne|Boat"), t("Kaş limanı, 3 numaralı baba|Kaş harbour, bollard 3"), "15"],
    [
      "11:00",
      t("Dolmuş|Minibus"),
      t("Kaş otogarı, Çukurbağ yönü|Kaş bus station, towards Çukurbağ"),
      "12",
    ],
    ["13:30", t("Tekne|Boat"), t("Kaş limanı, 3 numaralı baba|Kaş harbour, bollard 3"), "15"],
    [
      "19:45",
      t("Dönüş teknesi|Boat back"),
      t("Bizim iskele, son sefer|Our pier, last sailing"),
      "15",
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={SezlongShell}
      className="sz-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#gun", label: t("Bir gün|One day") },
        { to: "#deniz", label: t("Deniz suyu|The sea") },
        { to: "#yer", label: t("Yer ayırt|Hold a bed") },
      ]}
      action={{ to: "#yer", label: t("Yer ayırt|Hold a bed") }}
    >
      <section className="sz-kapak">
        <Photo
          image={p("hero")}
          ratio={[3, 2]}
          sizes="100vw"
          priority
          phone={{ ratio: [9, 10], sizes: "106vw" }}
          className="sz-kapak-foto"
        />
        <span className="sz-tente" aria-hidden="true" />
        <h1>{t("Bugün hiçbir yere yetişmiyorsunuz|Today you are late for nothing")}</h1>
        <div>
          <p>
            {t(
              "Kaş'ta küçük bir koy, on dört şezlong, alkolsüz bir bar. Şezlong ve şemsiye ücretsiz.|A small bay in Kaş, fourteen sunbeds and an alcohol-free bar. Beds and umbrellas are free.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section id="gun" className="sz-gun">
        <h2>{t("Güneşin burada bir işi var|The sun has a job here")}</h2>
        <div className="sz-yay" aria-hidden="true">
          <svg viewBox="0 0 1000 460">
            <path d="M40 460a460 460 0 0 1 920 0" />
          </svg>
          <span className="sz-gunes" />
        </div>
        <ol>
          {day.map(([time, name, note]) => (
            <li key={time} data-gir>
              <time>{time}</time>
              <h3>{name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="deniz" className="sz-deniz">
        <h2>{t("Deniz kaç derece?|How warm is the sea?")}</h2>
        <ol>
          {SEA.map((degrees, index) => (
            <li key={index} style={{ "--boy": (degrees - 12) / 16, "--i": index }}>
              <span>{degrees}°</span>
              <i aria-hidden="true" />
              <span>{month.format(new Date(Date.UTC(2026, index, 15)))}</span>
            </li>
          ))}
        </ol>
        <p>
          {t(
            "Uzun yıllar ortalaması. Ağustosta 28 derece; ocakta 17, yine de giren olur.|Long-term averages. 28 degrees in August; 17 in January, and someone always goes in.",
          )}
        </p>
      </section>

      <section className="sz-bar">
        <Photo
          image={p("semsiye")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="sz-semsiye"
        />
        <div>
          <h2>{t("Kumdan kalkmadan|Without leaving the sand")}</h2>
          <ul>
            {itemsOf(
              venue,
              "limonata",
              "karpuz",
              "balik-durum",
              "kalamar",
              "karides-taco",
              "buzlu-dondurma",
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
          image={p("limon")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 20vw, 50vw"
          className="sz-limon"
        />
      </section>

      <section className="sz-sefer">
        <Photo
          image={p("tekne")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 50vw, 130vw"
          className="sz-sefer-foto"
        />
        <div>
          <h2>{t("Denizden de gelinir|You can come by sea")}</h2>
          <ul>
            {boats.map(([time, kind, from, minutes]) => (
              <li key={time}>
                <time>{time}</time>
                <strong>{kind}</strong>
                <span>{from}</span>
                <span>
                  {minutes} {t("dk|min")}
                </span>
              </li>
            ))}
          </ul>
          <p>
            {t(
              "Mayıs–ekim arası her gün. Poyraz varsa tekne kalkmaz, dolmuş kalkar.|Daily from May to October. In a strong north-easterly the boat stays in; the minibus does not.",
            )}
          </p>
        </div>
      </section>

      <section id="yer" className="sz-yer">
        <Photo
          image={p("kus")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="sz-yer-foto"
        />
        <div>
          <h2>{t("On dört yer var, biri sizin|Fourteen beds, one is yours")}</h2>
          <p>
            {t(
              "Ayırtmak ücretsiz. Saat on bire kadar tutarız, sonra ilk gelen uzanır.|Holding one is free. We keep it until eleven, then whoever comes first lies down.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t(
              "Şezlong'da yer ayırtmak istiyorum.|I would like to hold a sunbed at Şezlong.",
            )}
            fields={[
              { name: "tarih", label: t("Gün|Day"), type: "date" },
              {
                name: "kisi",
                label: t("Kaç şezlong|How many beds"),
                type: "number",
                min: 1,
                max: 6,
                value: "2",
              },
              {
                name: "sira",
                label: t("Nerede|Where"),
                type: "select",
                options: [
                  t("Su kenarı|By the water"),
                  t("Orta sıra|Middle row"),
                  t("Çam gölgesi|Under the pines"),
                ],
              },
              {
                name: "not",
                label: t("Not (çocuk, köpek, tekerlekli sandalye)|Note (child, dog, wheelchair)"),
                type: "text",
              },
            ]}
            submit={t("Yerimi tut|Hold my bed")}
            note={requestNote(t)}
          />
        </div>
      </section>

      <section className="sz-kural">
        <h2>{t("Koyun üç kuralı|Three rules of the bay")}</h2>
        <ol>
          <li data-gir>{t("Hoparlör yok, dalga var.|No speakers. There are waves.")}</li>
          <li data-gir style={{ "--i": 1 }}>
            {t("Kabuk ve taş burada kalır.|Shells and stones stay here.")}
          </li>
          <li data-gir style={{ "--i": 2 }}>
            {t("İzmarit cebe, asla kuma.|Cigarette ends in a pocket, never the sand.")}
          </li>
        </ol>
        <Photo
          image={p("koy")}
          ratio={[4, 3]}
          sizes="(min-width: 1024px) 38vw, 100vw"
          className="sz-kural-foto"
        />
      </section>

      <section className="sz-son">
        <Photo
          image={p("aksam")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="sz-son-foto kt-kayan"
        />
        <div>
          <h2>{t("Küçük Koy No: 1|Küçük Koy No: 1")}</h2>
          <Hours venue={venue} className="mt-3" />
          <Contact venue={venue} className="mt-2" />
          <Questions venue={venue} className="mt-5" />
        </div>
      </section>
    </HomePage>
  );
}
