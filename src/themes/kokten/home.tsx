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

import { KoktenShell } from "./shell";

/**
 * Kökten's site digs (plan §11.10): leaf, bowl, root, compost. The page darkens as it goes down
 * and one taproot runs through every layer; what the kitchen throws away feeds the first line.
 */
type Shot = "hero" | "pazi" | "biber" | "kase" | "salata" | "humus" | "kasa";

export function KoktenHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const [bowl] = itemsOf(venue, "kase");
  const list = (...slugs: string[]) => (
    <ul className="kk-liste">
      {itemsOf(venue, ...slugs).map((item) => (
        <li key={item.id}>
          <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
            <T text={item.name} page={venue.locale} />
            <ItemPrice item={item} />
          </VenueLink>
        </li>
      ))}
    </ul>
  );
  const root = <span className="kk-kok" aria-hidden="true" />;
  const loop = [
    [
      "1",
      t("Soyulur|Peeled"),
      t("Kabuk ve sap ayrı kovaya.|Skins and stalks go into their own bucket."),
    ],
    [
      "2",
      t("Kaynar|Simmered"),
      t("İki saat; çorbaların suyu buradan.|Two hours; that is our soup stock."),
    ],
    ["3", t("Çürür|Rots"), t("Arka bahçede altmış gün.|Sixty days in the back yard.")],
    [
      "4",
      t("Döner|Returns"),
      t("Menemen'deki tarlaya, cumartesi kamyonuyla.|To the field in Menemen on Saturday's truck."),
    ],
  ] as const;
  return (
    <HomePage
      venue={venue}
      shell={KoktenShell}
      className="kk-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#kase", label: t("Kâse|The bowl") },
        { to: "#kok", label: t("Kökler|Roots") },
        { to: "#ofis", label: t("Ofise öğle|Office lunch") },
      ]}
      action={{ to: "#ofis", label: t("Ofise öğle|Office lunch") }}
    >
      <section className="kk-kapak">
        <h1>
          <span>{t("Aşağı|Dig")}</span> <span>{t("doğru|down")}</span>{" "}
          <span>{t("yiyin|for lunch")}</span>
        </h1>
        <div>
          <p>
            {t(
              "Alsancak'ta tamamı bitkisel bir mutfak. Yaprağı, sapı, kökü; hiçbirini atmıyoruz. Et, süt, yumurta ve bal girmez.|A fully plant-based kitchen in Alsancak. Leaf, stalk and root, all of it used. No meat, milk, eggs or honey.",
            )}
          </p>
          <Status venue={venue} />
        </div>
        <Photo
          image={p("hero")}
          ratio={[4, 5]}
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="kk-kapak-foto"
          priority
        />
      </section>

      <section className="kk-kat kk-yaprak">
        {root}
        <h2 data-gir>{t("Yaprak|Leaf")}</h2>
        <Photo
          image={p("humus")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 26vw, 70vw"
          className="kk-foto kk-foto-1"
        />
        <div className="kk-metin">
          <p>
            {t(
              "Sabah altıda kesilir, onda tabaktadır. Pazartesi pazı bitmişse salı da pazı yoktur.|Cut at six, on the plate by ten. If Monday's chard is gone, there is none on Tuesday either.",
            )}
          </p>
          {list("yesil-tabak", "avokado-ekmek", "mercimek-kofte", "yesil-suyu")}
        </div>
        <Photo
          image={p("pazi")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 26vw, 70vw"
          className="kk-foto kk-foto-2"
        />
      </section>

      <section id="kase" className="kk-kat kk-govde">
        {root}
        <Photo
          image={p("kase")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 48vw, 110vw"
          className="kk-kase"
        />
        <div className="kk-metin">
          <h2 data-gir>{t("Kâse|Bowl")}</h2>
          <p>
            {t(
              "Taban, protein, sos: üçünü siz seçersiniz, alerjeni ve fiyatı seçerken görürsünüz.|Base, protein, dressing: you pick all three and see allergens and price as you go.",
            )}
          </p>
          {bowl ? (
            <VenueLink venue={v} to={`menu#urun-${bowl.slug}`} className="kk-dugme">
              {t("Kâseni kur|Build your bowl")} <ItemPrice item={bowl} />
            </VenueLink>
          ) : null}
        </div>
      </section>

      <section id="kok" className="kk-kat kk-toprak">
        {root}
        <h2 data-gir>{t("Kök|Root")}</h2>
        <Photo
          image={p("biber")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 58vw, 140vw"
          className="kk-genis-foto"
        />
        <div className="kk-metin">
          <p>
            {t(
              "Pancar külde pişer, kabuğu cips olur. Havucun sapı pestoya, kerevizin yaprağı çorbaya gider.|Beetroot bakes in ash and its skin becomes crisps. Carrot tops go into pesto, celeriac leaves into soup.",
            )}
          </p>
          {list("mercimek-corbasi", "humus", "karnabahar", "falafel", "mantar-doner")}
        </div>
      </section>

      <section className="kk-kat kk-kompost">
        {root}
        <h2 data-gir>{t("Kompost|Compost")}</h2>
        <ol>
          {loop.map(([no, name, note], index) => (
            <li key={no} data-gir style={{ "--i": index }}>
              <h3>{name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
        <dl>
          <div>
            <dd data-say="38">38</dd>
            <dt>{t("kilo kompost, her hafta|kilos of compost every week")}</dt>
          </div>
          <div>
            <dd data-say="0">0</dd>
            <dt>{t("tek kullanımlık plastik|single-use plastic")}</dt>
          </div>
          <div>
            <dd data-say="41">41</dd>
            <dt>{t("kilometre, tarladan mutfağa|kilometres from field to kitchen")}</dt>
          </div>
        </dl>
      </section>

      <section id="ofis" className="kk-ofis">
        <div>
          <h2>{t("Ofise öğle, bisikletle|Office lunch, by bicycle")}</h2>
          <p>
            {t(
              "En az altı kâse, Alsancak ve Kordon içinde. Kâseler cam; ertesi gün boşları toplar, yıkarız.|Six bowls or more, within Alsancak and the Kordon. The bowls are glass; we collect and wash them the next day.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t(
              "Kökten'den ofise öğle yemeği istiyoruz.|We would like an office lunch from Kökten.",
            )}
            fields={[
              { name: "gun", label: t("Gün|Day"), type: "date" },
              { name: "saat", label: t("Saat|Time"), type: "time", value: "12:30" },
              {
                name: "kase",
                label: t("Kaç kâse|How many bowls"),
                type: "number",
                min: 6,
                max: 60,
                value: "8",
              },
              { name: "not", label: t("Adres ve alerjiler|Address and allergies"), type: "text" },
            ]}
            submit={t("Öğleyi planla|Plan the lunch")}
            note={requestNote(t)}
          />
        </div>
        <Photo
          image={p("salata")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="kk-ofis-foto"
        />
      </section>

      <section className="kk-adres">
        <Photo
          image={p("kasa")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 28vw, 100vw"
          className="kk-adres-foto"
        />
        <div>
          <h2>{t("Filizli Sokak|Filizli Street")}</h2>
          <Hours venue={venue} className="mt-3" />
          <Contact venue={venue} className="mt-2" />
        </div>
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
