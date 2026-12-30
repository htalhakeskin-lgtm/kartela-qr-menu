import { BaseShell } from "@/platform/theme/base/shell";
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

import { LunchSum } from "./home-client";

/**
 * Kepçe's site is the counter's long day (plan §11.10): lit before dawn, soup by half past six,
 * lids up at eleven, washed by eight. Written in three languages; every side is logical for RTL.
 */
type Shot = "hero" | "usta" | "corba" | "guvec" | "tencere" | "kepceler";

export function KepceHome({ venue, photos }: HomeProps<Shot>) {
  const t = sayer(venue.locale);
  const p = homePhotos(photos, venue.locale);
  const v = homeVenue(venue);
  const day = [
    [
      "04:30",
      t("Ocak yanar|The stove is lit|يُشعل الموقد"),
      t(
        "Fasulye akşamdan ıslaktır, ilk o girer.|The beans have soaked overnight; they go in first.|الفاصولياء منقوعة منذ المساء، فتدخل أولاً.",
      ),
    ],
    [
      "06:30",
      t("İlk çorba|First soup|أول حساء"),
      t(
        "Sirkeci trenleri, matbaacılar, gece bekçileri.|Commuters, printers and night watchmen.|ركاب القطار وعمال المطابع وحراس الليل.",
      ),
    ],
    [
      "11:00",
      t("Kapaklar açılır|The lids come off|تُرفع الأغطية"),
      t(
        "On dört tencere tezgâha dizilir.|Fourteen pots line up at the counter.|أربعة عشر قدراً تصطف على المنضدة.",
      ),
    ],
    [
      "12:30",
      t("Sıra kapıya varır|The queue reaches the door|يصل الصف إلى الباب"),
      t(
        "Sekiz dakikada masadasınız, sayıyoruz.|You are seated in eight minutes. We count.|تجلس خلال ثماني دقائق، نحن نعدّها.",
      ),
    ],
    [
      "16:00",
      t("Tencere dibi|The bottom of the pot|قاع القدر"),
      t(
        "En iyi pilav bu saatte kalır, bilen bilir.|The best rice is what is left now; regulars know.|ألذ الأرز ما يبقى في هذه الساعة.",
      ),
    ],
    [
      "20:00",
      t("Bakır yıkanır|The copper is washed|يُغسل النحاس"),
      t(
        "Yarına kalan yemek olmaz, ihtiyacı olana gider.|Nothing waits for tomorrow; it goes to those who need it.|لا يبقى طعام للغد، بل يذهب لمن يحتاجه.",
      ),
    ],
  ] as const;
  const pots = itemsOf(
    venue,
    "kuru-fasulye",
    "karniyarik",
    "hunkar-begendi",
    "tas-kebabi",
    "izmir-kofte",
    "sebzeli-guvec",
    "zeytinyagli-enginar",
    "nohutlu-pilav",
    "firin-sutlac",
  );
  const lunch = itemsOf(
    venue,
    "kuru-fasulye",
    "etli-nohut",
    "izmir-kofte",
    "firin-tavuk",
    "sebzeli-guvec",
  ).flatMap((item) =>
    item.defaultPrice ? [{ name: item.name.text, minor: item.defaultPrice.amountMinor }] : [],
  );
  return (
    <HomePage
      venue={venue}
      shell={BaseShell}
      className="kp-ana"
      links={[
        { to: "menu", label: t("Menü|Menu|القائمة") },
        { to: "#gun", label: t("Bir gün|One day|يومنا") },
        { to: "#isyeri", label: t("İş yerine|For offices|للشركات") },
        { to: "#adres", label: t("Adres|Find us|العنوان") },
      ]}
      action={{ to: "#isyeri", label: t("İş yerine yemek|Office lunch|غداء الشركات") }}
    >
      <section className="kp-kapak">
        <Photo
          image={p("hero")}
          ratio={[3, 2]}
          sizes="100vw"
          priority
          phone={{ ratio: [1, 1], sizes: "105vw" }}
          className="kp-kapak-foto"
        />
        <div className="kp-buhar" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="kp-tabela">
          <p>{t("Esnaf lokantası, 1968|Tradesmen's lokanta, 1968|مطعم شعبي منذ 1968")}</p>
          <h1>{t("Ne pişti bugün?|What is cooking today?|ماذا طُبخ اليوم؟")}</h1>
        </div>
        <div className="kp-kapak-yazi">
          <p>
            {t(
              "Sirkeci'de on dört tencere, tek tezgâh. Parmağınızla gösterin, tabağa koyalım; az isterseniz yarım porsiyon var.|Fourteen pots and one counter in Sirkeci. Point at what you like and we plate it; there are half portions too.|أربعة عشر قدراً ومنضدة واحدة في سيركجي. أشر إلى ما تحب ونضعه في الطبق، وهناك نصف حصة أيضاً.",
            )}
          </p>
          <Status venue={venue} />
        </div>
      </section>

      <section className="kp-tezgah">
        <h2>{t("Camın arkasında|Behind the glass|خلف الزجاج")}</h2>
        <ul>
          {pots.map((item) => (
            <li key={item.id}>
              <VenueLink venue={v} to={`menu#urun-${item.slug}`}>
                <strong>
                  <T text={item.name} page={venue.locale} />
                </strong>
                <ItemPrice item={item} />
              </VenueLink>
            </li>
          ))}
        </ul>
      </section>

      <section id="gun" className="kp-gun">
        <div className="kp-gun-bas">
          <h2>
            {t("On beş buçuk saatlik gün|A fifteen-and-a-half-hour day|يوم من خمس عشرة ساعة ونصف")}
          </h2>
          <Photo
            image={p("usta")}
            ratio={[4, 5]}
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="kp-usta"
          />
        </div>
        <ol>
          {day.map(([time, name, note]) => (
            <li key={time} data-gir>
              <time>
                <bdi dir="ltr">{time}</bdi>
              </time>
              <h3>{name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="kp-uclu">
        <figure>
          <Photo image={p("corba")} ratio={[1, 1]} sizes="(min-width: 1024px) 34vw, 80vw" />
          <figcaption>{t("Çorba|Soup|حساء")}</figcaption>
        </figure>
        <figure>
          <Photo image={p("guvec")} ratio={[1, 1]} sizes="(min-width: 1024px) 34vw, 80vw" />
          <figcaption>{t("Sulu yemek|Stew|يخنة")}</figcaption>
        </figure>
        <figure>
          <Photo image={p("tencere")} ratio={[1, 1]} sizes="(min-width: 1024px) 34vw, 80vw" />
          <figcaption>{t("Güveç|Casserole|طاجن")}</figcaption>
        </figure>
      </section>

      <section id="isyeri" className="kp-isyeri">
        <div>
          <h2>
            {t("İş yerinize sefertasıyla|To your office, in tiffin tins|إلى مكتبك في علب الطعام")}
          </h2>
          <p>
            {t(
              "Sirkeci, Cağaloğlu ve Eminönü'ne on kişiden itibaren. Kap bizim, ertesi gün alırız.|To Sirkeci, Cağaloğlu and Eminönü for ten people or more. The tins are ours; we collect them the next day.|إلى سيركجي وجاغال أوغلو وأمينونو ابتداءً من عشرة أشخاص. العلب لنا ونستلمها في اليوم التالي.",
            )}
          </p>
        </div>
        <RequestForm
          phone={venue.info?.whatsapp ?? ""}
          subject={t(
            "Kepçe'den iş yerimize yemek istiyoruz.|We would like lunch at our office from Kepçe.|نرغب في غداء لمكتبنا من كبتشه.",
          )}
          fields={[
            { name: "gun", label: t("Gün|Day|اليوم"), type: "date" },
            { name: "saat", label: t("Saat|Time|الساعة"), type: "time", value: "12:15" },
            {
              name: "adres",
              label: t("Adres ve not|Address and note|العنوان وملاحظة"),
              type: "text",
            },
          ]}
          submit={t("Yemeği iste|Ask for lunch|اطلب الغداء")}
          note={requestNote(t)}
        >
          <LunchSum
            dishes={lunch}
            words={{
              dish: t("Ana yemek|Main dish|الطبق الرئيسي"),
              people: t("Kaç kişi|People|عدد الأشخاص"),
              total: t("Ana yemekler toplamı|Total for the mains|مجموع الأطباق الرئيسية"),
            }}
          />
        </RequestForm>
      </section>

      <section className="kp-bakir">
        <Photo
          image={p("kepceler")}
          ratio={[3, 2]}
          sizes="(min-width: 1024px) 100vw, 200vw"
          className="kp-bakir-foto kt-kayan"
        />
        <blockquote>
          {t(
            "Dedem kepçeyi duvara asar, “bu inerse dükkân açıktır” derdi. Elli sekiz yıldır pazar hariç her sabah iner.|My grandfather hung the ladle on the wall and said: when it comes down, we are open. It has come down every morning but Sunday for fifty-eight years.|كان جدي يعلّق المغرفة على الجدار ويقول: إذا نزلت فالمحل مفتوح. تنزل كل صباح منذ ثمانية وخمسين عاماً إلا الأحد.",
          )}
        </blockquote>
      </section>

      <section id="adres" className="kp-adres">
        <div>
          <h2>{t("Hocapaşa'da, köşede|On the corner in Hocapaşa|على الزاوية في هوجاباشا")}</h2>
          <Contact venue={venue} className="mt-3" />
        </div>
        <Hours venue={venue} />
        <Questions venue={venue} />
      </section>
    </HomePage>
  );
}
