import type { ItemView } from "@/platform/menu/view";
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

import { KivilcimShell } from "./shell";

/**
 * Kıvılcım's site stands in front of the fire (plan §11.10): sparks rise over the first screen,
 * the hearth is drawn from above with every skewer on its own coals, and since nobody can book a
 * chair, the page says when one is free.
 */
type Shot = "hero" | "alev" | "sis" | "izgara" | "tepsi" | "firin";

/** Guests at the hearth per hour, 12–23: a typical weekday, out of eighteen chairs. */
const CROWD = [9, 16, 12, 5, 3, 4, 8, 15, 18, 17, 11, 6];

export function KivilcimHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const zones = [
    {
      key: "harli",
      name: t("Harlı köz|Roaring coals"),
      heat: "700°",
      items: itemsOf(venue, "ciger", "cop-sis"),
      minutes: [4, 5],
    },
    {
      key: "orta",
      name: t("Oturmuş köz|Settled coals"),
      heat: "450°",
      items: itemsOf(venue, "adana", "urfa", "kuzu-sis"),
      minutes: [9, 9, 11],
    },
    {
      key: "kul",
      name: t("Kül kenarı|The ash edge"),
      heat: "250°",
      items: itemsOf(venue, "kanat", "sogan-salatasi"),
      minutes: [16, 20],
    },
  ];
  const skewer = (item: ItemView, minutes: number, index: number) => (
    <li key={item.id} data-gir style={{ "--i": index, "--gelis": "translateY(-60%)" }}>
      <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
        <span className={`kv-sis kv-sis-${item.slug}`} aria-hidden="true">
          {Array.from({ length: 6 }, (_, piece) => (
            <i key={piece} />
          ))}
        </span>
        <strong>
          <T text={item.name} page={venue.locale} />
        </strong>
        <span>
          {minutes} {t("dk|min")}
        </span>
        <ItemPrice item={item} />
      </VenueLink>
    </li>
  );
  return (
    <HomePage
      venue={venue}
      shell={KivilcimShell}
      className="kv-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#ocak", label: t("Ocağın haritası|The hearth") },
        { to: "#sandalye", label: t("Boş sandalye|Free chairs") },
        { to: "#disari", label: t("Dışarıya ocak|Catering") },
      ]}
      action={{ to: "#sandalye", label: t("Boş sandalye|Free chairs") }}
    >
      <section className="kv-kapak" data-sahne>
        <Photo
          image={p("alev")}
          ratio={[3, 2]}
          sizes="100vw"
          priority
          phone={{ ratio: [4, 7], sizes: "115vw" }}
          className="kv-kapak-foto"
        />
        <div className="kv-kivilcimlar" aria-hidden="true">
          {Array.from({ length: 22 }, (_, index) => (
            <i
              key={index}
              style={{ "--i": index, "--x": (index * 37) % 100, "--s": (index * 13) % 7 }}
            />
          ))}
        </div>
        <div className="kv-kapak-yazi">
          <h1>{t("Ateşe en yakın sandalye|The chair closest to the fire")}</h1>
          <p>
            {t(
              "Adana Seyhan'da on sekiz sandalyeli ocakbaşı. Meşe kömürü, zırh kıyması, bir usta. Masa yok, tabela da pek görünmez; dumanı takip edin.|An eighteen-chair hearth in Seyhan, Adana. Oak charcoal, hand-chopped mince, one grill master. No tables and hardly a sign; follow the smoke.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section id="ocak" className="kv-ocak">
        <h2>{t("Her şişin közü ayrı|Every skewer has its own coals")}</h2>
        <div>
          {zones.map(({ key, name, heat, items, minutes }) => (
            <div key={key} className={`kv-bolge kv-${key}`}>
              <ul>{items.map((item, index) => skewer(item, minutes[index] ?? 0, index))}</ul>
              <h3>
                {name} <span>{heat}</span>
              </h3>
            </div>
          ))}
        </div>
      </section>

      <section className="kv-zirh" data-sahne>
        <svg viewBox="0 0 600 220" aria-hidden="true">
          <path
            d="M30 60C120 190 480 190 570 60L548 44C470 130 130 130 52 44Z"
            className="kv-celik"
          />
          <path d="M18 66 44 20l26 14-20 44ZM582 66 556 20l-26 14 20 44Z" className="kv-sap" />
        </svg>
        <div>
          <h2>{t("Makine yok, zırh var|No mincer, only the zırh")}</h2>
          <p>
            {t(
              "Kıymayı iki elli zırhla, her sabah tezgâhta çekeriz. Kol ve kaburga eti, beşte bir kuyruk yağı, tuz. Makineden geçen et ısınır, yağı kaçar; şişte de durmaz.|We chop the mince every morning with a two-handled blade. Shoulder and rib, one part tail fat in five, salt. A mincer warms the meat, the fat runs, and it will not hold the skewer.",
            )}
          </p>
        </div>
      </section>

      <div className="kv-akan" aria-hidden="true">
        <div className="kt-serit">
          <p>
            {t("Adana Urfa Ciğer Çöp şiş Kanat Lahmacun|Adana Urfa Liver Wings Lahmacun Künefe")}
          </p>
        </div>
        <div className="kt-serit kt-serit-ters">
          <p>{t("Közde soğan Şalgam Yayık ayranı Künefe|Charred onion Şalgam Churned ayran")}</p>
        </div>
      </div>

      <section className="kv-foto">
        <Photo
          image={p("sis")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="kt-kayan"
        />
        <Photo
          image={p("izgara")}
          ratio={[2, 3]}
          sizes="(min-width: 1024px) 30vw, 58vw"
          className="kt-kayan"
        />
        <Photo
          image={p("tepsi")}
          ratio={[16, 9]}
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="kt-kayan"
        />
      </section>

      <section id="sandalye" className="kv-sandalye">
        <div>
          <h2>{t("Yer ayırtılmaz, denk getirilir|No bookings, only good timing")}</h2>
          <p>
            {t(
              "On sekiz sandalye, gelene göre. Sıradan bir hafta içi gününde ocağın başı böyle dolar; en rahat saat üçle beş arası.|Eighteen chairs, first come first served. This is how the hearth fills on an ordinary weekday; the easiest hours are between three and five.",
            )}
          </p>
        </div>
        <ol aria-label={t("Saatlere göre dolu sandalye|Chairs taken by hour")}>
          {CROWD.map((count, index) => (
            <li key={index} data-gir style={{ "--i": index, "--n": count / 18 }}>
              <span className="kv-dolu">{count}</span>
              <span className="kv-cubuk" aria-hidden="true" />
              <span className="kv-saat">{index + 12}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="kv-firin">
        <Photo
          image={p("firin")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 170vw"
          className="kv-firin-foto kt-kayan"
        />
        <div>
          <h2>{t("Doksan saniye|Ninety seconds")}</h2>
          <p>
            {t(
              "Lahmacun taş fırına girer, bir nefes bekler, çıtır çıkar.|Lahmacun goes into the stone oven, stays for a breath and comes out crisp.",
            )}
          </p>
          <ul>
            {itemsOf(venue, "lahmacun", "icli-kofte", "kunefe").map((item) => (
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

      <section id="disari" className="kv-disari">
        <Photo
          image={p("hero")}
          ratio={[3, 4]}
          sizes="(min-width: 1024px) 34vw, 100vw"
          className="kv-disari-foto"
        />
        <div>
          <h2>{t("Ocağı size getirelim|We bring the hearth to you")}</h2>
          <p>
            {t(
              "Bağ evi, düğün, şantiye açılışı. Ustası, kömürü ve lavaşıyla geliriz; siz yalnızca yeri gösterin. En az otuz kişi, Adana ve çevresi.|Vineyard houses, weddings, site openings. We arrive with the grill master, the charcoal and the flatbread; you only show us where. From thirty people, in and around Adana.",
            )}
          </p>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t(
              "Kıvılcım'dan dışarıya ocak istiyorum.|I would like Kıvılcım to cater for us.",
            )}
            fields={[
              { name: "tarih", label: t("Tarih|Date"), type: "date" },
              {
                name: "kisi",
                label: t("Kaç kişi|People"),
                type: "number",
                min: 30,
                max: 400,
                value: "50",
              },
              {
                name: "yer",
                label: t("Yer ve isteğiniz|Where, and what you would like"),
                type: "text",
              },
            ]}
            submit={t("Teklif iste|Ask for a quote")}
            note={requestNote(t)}
          />
        </div>
      </section>

      <section id="adres" className="kv-adres">
        <h2>{t("Dumanın adresi|Where the smoke is")}</h2>
        <Contact venue={venue} />
        <Hours venue={venue} />
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
