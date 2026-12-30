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
  sayer,
  Status,
} from "@/platform/theme/home/parts";

import { PeksimetShell } from "./shell";

/**
 * Peksimet's site is the oven's night shift (plan §11.10): the mouth of the oven, a clock that
 * turns through the eighteen hours of the dough, a loaf cut open and explained, and tomorrow's
 * bread written on a paper slip.
 */
type Shot = "hero" | "usta" | "yogurma" | "somun" | "raf" | "simit" | "kruvasan";

/** A point on the 24-hour dial, midnight at the top. */
const at = (hour: number, radius: number) => {
  const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2;
  return [200 + Math.cos(angle) * radius, 200 + Math.sin(angle) * radius].map((n) => n.toFixed(1));
};

export function PeksimetHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const shift = [
    [
      13.5,
      "13.30",
      t("Maya uyanır|The starter wakes"),
      t(
        "Un, su, tuz ve on bir yaşında bir maya.|Flour, water, salt and an eleven-year-old starter.",
      ),
    ],
    [
      17,
      "17.00",
      t("Üç katlama|Three folds"),
      t("Yarım saat arayla; elle, ıslak elle.|Half an hour apart, by hand, with wet hands."),
    ],
    [
      21,
      "21.00",
      t("Soğuk uyku|The cold sleep"),
      t(
        "Dolapta dört derece. Tadın çoğu burada olur.|Four degrees in the fridge. Most of the flavour happens here.",
      ),
    ],
    [
      5.5,
      "05.30",
      t("Odun atılır|Wood goes in"),
      t(
        "Taş, iki saatte iki yüz elli dereceye gelir.|The stone takes two hours to reach two hundred and fifty degrees.",
      ),
    ],
    [
      7.5,
      "07.30",
      t("Kapı açılır|The door opens"),
      t(
        "İlk somunlar rafa çıkar; koku Hamur Sokak'ı tutar.|The first loaves reach the shelf and the street fills with the smell.",
      ),
    ],
  ] as const;
  const [arcFrom, arcTo] = [at(13.5, 150), at(7.5, 150)];
  const breads = itemsOf(venue, "eksi-maya", "cavdar", "siyez", "simit", "kruvasan");
  const wa = (text: string) =>
    `https://wa.me/${venue.info?.whatsapp?.slice(1) ?? ""}?text=${encodeURIComponent(text)}`;
  return (
    <HomePage
      venue={venue}
      shell={PeksimetShell}
      className="pk-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#vardiya", label: t("Gece vardiyası|Night shift") },
        { to: "#ayirt", label: t("Ekmek ayırt|Reserve a loaf") },
        { to: "#adres", label: t("Adres|Visit") },
      ]}
      action={{ to: "#ayirt", label: t("Ekmek ayırt|Reserve a loaf") }}
    >
      <section className="pk-kapak">
        <Photo
          image={p("hero")}
          ratio={[3, 2]}
          sizes="100vw"
          priority
          phone={{ ratio: [1, 1], sizes: "105vw" }}
          className="pk-kapak-foto"
        />
        <div>
          <h1>{t("Siz uyurken ekmek uyanır.|While you sleep, the bread wakes.")}</h1>
          <p>
            {t(
              "Cihangir'de odun ateşli mahalle fırını. Ekşi maya günde iki kez, simit üç kez çıkar.|A wood-fired neighbourhood bakery in Cihangir. Sourdough twice a day, simit three times.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section id="vardiya" className="pk-vardiya">
        <div className="pk-saat">
          <svg viewBox="0 0 400 400" aria-hidden="true">
            <circle cx="200" cy="200" r="190" className="pk-kadran" />
            <path
              d={`M${String(arcFrom[0])} ${String(arcFrom[1])}A150 150 0 1 1 ${String(arcTo[0])} ${String(arcTo[1])}`}
              className="pk-yay"
            />
            {Array.from({ length: 24 }, (_, hour) => {
              const [x1, y1] = at(hour, 188);
              const [x2, y2] = at(hour, hour % 6 === 0 ? 168 : 178);
              return (
                <path
                  key={hour}
                  d={`M${String(x1)} ${String(y1)}L${String(x2)} ${String(y2)}`}
                  className="pk-cizik"
                />
              );
            })}
            {[0, 6, 12, 18].map((hour) => {
              const [x, y] = at(hour, 118);
              return (
                <text key={hour} x={x} y={y} textAnchor="middle" dominantBaseline="central">
                  {hour}
                </text>
              );
            })}
            {shift.map(([hour]) => {
              const [x, y] = at(hour, 150);
              return <circle key={hour} cx={x} cy={y} r="11" className="pk-nokta" />;
            })}
            <path d="M196 214 200 74l4 140Z" className="pk-yelkovan" />
            <circle cx="200" cy="200" r="13" />
          </svg>
        </div>
        <div>
          <h2>{t("On sekiz saatlik vardiya|An eighteen-hour shift")}</h2>
          <ol>
            {shift.map(([hour, label, name, note]) => (
              <li key={hour} data-gir>
                <span>{label}</span>
                <h3>{name}</h3>
                <p>{note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pk-eller">
        <Photo
          image={p("yogurma")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="kt-kayan"
        />
        <Photo
          image={p("usta")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="kt-kayan"
        />
      </section>

      <section className="pk-kesit">
        <Photo
          image={p("somun")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 160vw"
          className="pk-kesit-foto"
        />
        <div>
          <h2>{t("İyi ekmek ses çıkarır|Good bread makes a sound")}</h2>
          <dl>
            <div data-gir>
              <dt>{t("Kabuk|Crust")}</dt>
              <dd>
                {t(
                  "Fırından çıkınca çıtırdar. Fırıncılar buna ekmeğin türküsü der.|It crackles as it cools. Bakers call it the song of the bread.",
                )}
              </dd>
            </div>
            <div data-gir>
              <dt>{t("Göz|Crumb")}</dt>
              <dd>
                {t(
                  "Büyüklü küçüklü olmalı; hepsi aynıysa makine yapmıştır.|Holes should be large and small; if they match, a machine made them.",
                )}
              </dd>
            </div>
            <div data-gir>
              <dt>{t("Ömür|Life")}</dt>
              <dd>
                {t(
                  "Bez torbada dört gün. Beşinci gün peksimet olur; adımız oradan gelir.|Four days in a cloth bag. On the fifth it becomes peksimet, which is where our name comes from.",
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="pk-sayilar">
        <div>
          <Photo
            image={p("simit")}
            ratio={[1, 1]}
            sizes="(min-width: 1024px) 28vw, 100vw"
            className="aspect-square"
          />
          <p>
            <strong data-say="3">3</strong>{" "}
            {t("kez simit: 06.30, 10.00, 15.00|times simit: 06.30, 10.00, 15.00")}
          </p>
        </div>
        <div>
          <Photo
            image={p("kruvasan")}
            ratio={[1, 1]}
            sizes="(min-width: 1024px) 28vw, 100vw"
            className="aspect-square"
          />
          <p>
            <strong data-say="27">27</strong>{" "}
            {t("kat kruvasan, sabah 08.00|layers in a croissant, at 08.00")}
          </p>
        </div>
        <div>
          <Photo
            image={p("raf")}
            ratio={[1, 1]}
            sizes="(min-width: 1024px) 28vw, 100vw"
            className="aspect-square"
          />
          <p>
            <strong data-say="60">60</strong>{" "}
            {t("somun, ikinci posta 16.00|loaves, second batch at 16.00")}
          </p>
        </div>
      </section>

      <section id="ayirt" className="pk-ayirt">
        <div className="pk-fis">
          <h2>{t("Yarının ekmeği|Tomorrow's bread")}</h2>
          <ul>
            {breads.map((item) => (
              <li key={item.id}>
                <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                  <span>
                    <T text={item.name} page={venue.locale} />
                  </span>
                  <ItemPrice item={item} />
                </VenueLink>
              </li>
            ))}
          </ul>
          <RequestForm
            phone={venue.info?.whatsapp ?? ""}
            subject={t(
              "Peksimet'ten ekmek ayırtmak istiyorum.|I would like to reserve bread at Peksimet.",
            )}
            fields={[
              {
                name: "ekmek",
                label: t("Hangisi|Which one"),
                type: "select",
                options: breads.map((item) => item.name.text),
              },
              {
                name: "adet",
                label: t("Kaç adet|How many"),
                type: "number",
                min: 1,
                max: 20,
                value: "1",
              },
              { name: "gun", label: t("Gün|Day"), type: "date" },
              {
                name: "posta",
                label: t("Hangi posta|Which batch"),
                type: "select",
                options: ["07.30", "16.00"],
              },
            ]}
            submit={t("Ayır|Set it aside")}
            note={t(
              "Çıkış saatinden bir saat sonrasına kadar tutarız. Mesaj WhatsApp'ta açılır; bu sayfa bilgi saklamaz.|We hold it for an hour after it leaves the oven. The message opens in WhatsApp; this page stores nothing.",
            )}
          />
        </div>
        <div className="pk-iki">
          <article data-gir>
            <h3>{t("Askıda ekmek|Bread on the hook")}</h3>
            <p>
              {t(
                "Bir somun fazla alıp askıya bırakabilirsiniz. İhtiyacı olan sormadan alır. Kapanışta kalan ekmek de oraya asılır.|Buy one loaf more and leave it on the hook. Whoever needs it takes it without asking. What is left at closing hangs there too.",
              )}
            </p>
          </article>
          <article data-gir>
            <h3>{t("Kafe ve lokantalara|For cafés and restaurants")}</h3>
            <p>
              {t(
                "Beyoğlu, Beşiktaş ve Kadıköy'e her sabah 07.00'den önce dağıtım. En az on somun; faturalı.|Deliveries to Beyoğlu, Beşiktaş and Kadıköy before 07.00 every morning. From ten loaves, with an invoice.",
              )}
            </p>
            <a
              href={wa(
                t(
                  "Merhaba, işletmemiz için toptan ekmek bilgisi rica ediyorum.|Hello, I would like wholesale information for our business.",
                ),
              )}
              rel="noopener noreferrer"
            >
              {t("Toptan liste iste|Ask for the wholesale list")}
            </a>
          </article>
        </div>
      </section>

      <section id="adres" className="pk-adres">
        <h2>{t("Kokuyu takip edin|Follow the smell")}</h2>
        <div>
          <Contact venue={venue} />
          <Hours venue={venue} />
          <Questions venue={venue} />
        </div>
      </section>
    </HomePage>
  );
}
