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

import { SeatPicker } from "./home-client";
import { YosunShell } from "./shell";

/**
 * Yosun's site is the evening at the counter (plan §11.10): the chef's bent back, twelve stools to
 * choose from, the pieces passing one by one in the chef's order, three numbers about rice.
 */
type Shot = "hero" | "yerlestirme" | "tezgah" | "bir" | "iki" | "uc" | "dort" | "kutu";

export function YosunHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const order = [
    [
      "uc",
      "levrek-nigiri",
      t(
        "Hafif başlar: beyaz balık, üstüne bir fırça soya.|It starts light: white fish, one brush of soy.",
      ),
    ],
    ["iki", "somon-nigiri", t("Yağ yavaş yavaş gelir.|The fat arrives slowly.")],
    [
      "bir",
      "ton-nigiri",
      t(
        "Gecenin ortası; en koyu, en sessiz lokma.|The middle of the night; the darkest, quietest bite.",
      ),
    ],
    ["dort", "karides-nigiri", t("Ilık servis edilir, hemen yenir.|Served warm, eaten at once.")],
  ] as const;
  const platter = itemsOf(venue, "nigiri-tabagi")[0];
  return (
    <HomePage
      venue={venue}
      shell={YosunShell}
      className="ys-ana"
      links={[
        { to: "menu", label: t("Menü|Menu") },
        { to: "#tabure", label: t("Tabure seç|Pick a stool") },
        { to: "#sira", label: t("Ustanın sırası|The order") },
        { to: "#adres", label: t("Adres|Visit") },
      ]}
      action={{ to: "#tabure", label: t("Tabure seç|Pick a stool") }}
    >
      <section className="ys-kapak">
        <Photo
          image={p("hero")}
          ratio={[3, 2]}
          sizes="100vw"
          priority
          phone={{ ratio: [4, 7], sizes: "115vw" }}
          className="ys-kapak-foto"
        />
        <div>
          <h1>
            {t("On iki tabure|Twelve stools")}
            <br />
            {t("bir bıçak|one knife")}
          </h1>
          <Status venue={venue} />
        </div>
      </section>

      <section className="ys-giris">
        <p data-gir>
          {t(
            "Karaköy'de bir ara sokakta tek bir tezgâh. Karşınızda usta, önünüzde bir tahta. Lokma yapılır, önünüze konur, on saniye içinde yenir. Hepsi bu.|A single counter on a side street in Karaköy. The chef in front of you, a board between you. A piece is made, set down and eaten within ten seconds. That is all.",
          )}
        </p>
        <VenueLink venue={v} to="menu">
          {t("Menüye bak|See the menu")}
        </VenueLink>
      </section>

      <section id="tabure" className="ys-tabure">
        <h2>{t("Taburenizi seçin|Pick your stool")}</h2>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t("Yosun'da tezgâhta yer istiyorum.|I would like a place at Yosun's counter.")}
          fields={[
            { name: "tarih", label: t("Tarih|Date"), type: "date" },
            {
              name: "saat",
              label: t("Oturum|Sitting"),
              type: "select",
              options: ["12:30", "14:30", "18:30", "20:30"],
            },
            { name: "not", label: t("Yemediğiniz bir şey|Anything you do not eat"), type: "text" },
          ]}
          submit={t("Yerimi iste|Ask for my place")}
          note={requestNote(t)}
        >
          <SeatPicker
            words={{
              legend: t("Tezgâhtaki yer|Place at the counter"),
              stool: t("Tabure|Stool"),
              field: t("tabure|stool"),
              chef: t("Usta|Chef"),
              notes: [
                t("Kapıya yakın, en serin uç.|Near the door, the coolest end."),
                t("Ustanın elini en iyi gören yer.|The best view of the chef's hands."),
                t("Çay ocağının yanı; sohbet burada uzar.|By the tea kettle; talk runs long here."),
              ],
            }}
          />
        </RequestForm>
      </section>

      <section id="sira" className="ys-sira">
        <div className="ys-sira-ic">
          <h2>{t("Ustanın sırası|The chef's order")}</h2>
          <ol>
            {order.map(([shot, slug, note]) => {
              const item = itemsOf(venue, slug)[0];
              return item ? (
                <li key={slug}>
                  <Photo
                    image={p(shot)}
                    ratio={[4, 5]}
                    sizes="(min-width: 1024px) 34vw, 78vw"
                    eager
                  />
                  <h3>
                    <VenueLink
                      venue={v}
                      to={`menu#urun-${item.slug}`}
                      className="inline-flex min-h-11 items-center"
                    >
                      <T text={item.name} page={venue.locale} />
                    </VenueLink>
                    <ItemPrice item={item} />
                  </h3>
                  <p>{note}</p>
                </li>
              ) : null;
            })}
            <li>
              <Photo
                image={p("kutu")}
                ratio={[4, 5]}
                sizes="(min-width: 1024px) 34vw, 78vw"
                eager
              />
              <h3>
                {t("Sekizini birden|All eight at once")}
                {platter ? <ItemPrice item={platter} /> : null}
              </h3>
              <p>
                {t(
                  "Sıraya karar vermek istemezseniz tezgâhtan sekiz nigiri isteyin.|If you would rather not decide, ask for eight nigiri from the counter.",
                )}
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="ys-pirinc">
        <div data-gir>
          <span data-say="37">37</span>
          <p>
            {t(
              "derece. Pirinç el sıcaklığında, balık serin.|degrees. Rice at the warmth of a hand, fish cool.",
            )}
          </p>
        </div>
        <div data-gir>
          <span data-say="14">14</span>
          <p>{t("gram pirinç. Bir lokma, iki değil.|grams of rice. One bite, not two.")}</p>
        </div>
        <div data-gir>
          <span data-say="10">10</span>
          <p>
            {t(
              "saniye. Sonra pirinç soğur, tuz iner.|seconds. After that the rice cools and the salt sinks.",
            )}
          </p>
        </div>
      </section>

      <section className="ys-tezgah">
        <Photo
          image={p("tezgah")}
          ratio={[12, 5]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="kt-kayan"
        />
        <ul>
          <li data-gir>
            {t(
              "Parfüm sürmeden gelin; balık koku tutar.|Come without perfume; fish holds a scent.",
            )}
          </li>
          <li data-gir>
            {t("Elle yemek serbest, hatta iyidir.|Eating with your hands is fine, better even.")}
          </li>
          <li data-gir>
            {t(
              "Wasabi zaten içinde; soyaya karıştırmayın.|The wasabi is already inside; keep it out of the soy.",
            )}
          </li>
          <li data-gir>
            {t(
              "Geç kalırsanız yazın, on beş dakika bekletiriz.|Running late? Write to us, we hold a stool fifteen minutes.",
            )}
          </li>
        </ul>
      </section>

      <section id="adres" className="ys-adres">
        <Photo
          image={p("yerlestirme")}
          ratio={[1, 1]}
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="aspect-square"
        />
        <div>
          <h2>{t("Karaköy, perde arkası|Karaköy, behind the curtain")}</h2>
          <p>
            {t(
              "Tabela yok; arkasında ışık yanan lacivert perdeyi arayın.|There is no sign; look for the navy curtain with a light behind it.",
            )}
          </p>
          <Hours venue={venue} className="mt-6" />
          <Contact venue={venue} className="mt-6" />
          <Questions venue={venue} className="mt-6" />
        </div>
      </section>
    </HomePage>
  );
}
