import { getImageProps } from "next/image";
import type { ComponentType, ReactNode } from "react";

import { SiteCredit } from "../../../components/layout/site-credit";
import { formatPhone } from "../../../lib/format";
import { uiText } from "../../i18n/ui";
import type { ImageView, ItemView, VenueView } from "../../menu/view";
import type { Locale } from "../../tenant/locales";
import { HomeNav } from "../base/home-nav";
import { FillPhoto } from "../base/item-parts";
import type { ShellProps } from "../contract";
import { croppedImage } from "../image-crop";
import { HomeMotion, type HomeVenue, OpenNow, VenueLink } from "./client";
import type { HomePhoto } from "./content";
import { hourRows } from "./open-state";

/**
 * The parts every business home page shares (K-68): words, photos, products by slug, the page's
 * frame. No layout lives here — each theme draws its own scenes in src/themes/{theme}/home.tsx.
 */

/** "Türkçe|English" (|العربية): the page's own words, beside the markup they belong to. */
export type Say = (text: string) => string;

export function sayer(locale: Locale): Say {
  return (text) => {
    const [tr = "", en = tr, ar] = text.split("|");
    return locale === "tr" ? tr : locale === "ar" ? (ar ?? en) : en;
  };
}

/** A theme names the photos it needs; the venue's file has to have them. */
export type HomeProps<Key extends string> = {
  venue: VenueView;
  photos: Record<Key, HomePhoto>;
};

export function homeVenue({ slug, locale, defaultLocale }: VenueView): HomeVenue {
  return { slug, locale, defaultLocale };
}

/** Photos by name, shown with the page's language. */
export function homePhotos<Key extends string>(
  photos: Record<Key, HomePhoto>,
  locale: Locale,
): (key: Key) => ImageView {
  return (key) => {
    const { url, width, height, alt, focal = [50, 50] } = photos[key];
    const lang = locale === "tr" ? "tr" : locale === "ar" && alt.ar ? "ar" : "en";
    return {
      src: url,
      width,
      height,
      alt: { text: alt[lang] ?? alt.en ?? alt.tr, lang, fallback: false },
      focalX: focal[0],
      focalY: focal[1],
    };
  };
}

/** Products by slug, in the order asked; one that left the menu simply does not appear. */
export function itemsOf(venue: VenueView, ...slugs: string[]): ItemView[] {
  return slugs.flatMap((slug) => venue.items.filter((item) => item.slug === slug));
}

/** The price as the menu writes it: the home page never states one of its own. */
export function ItemPrice({ item, className }: { item: ItemView; className?: string }) {
  const price = item.defaultPrice;
  return price ? (
    <span className={`whitespace-nowrap tabular-nums ${className ?? ""}`}>
      {price.amount}
      {price.label ? <small className="text-[0.7em] font-normal"> {price.label}</small> : null}
    </span>
  ) : null;
}

/**
 * A framed photo: the frame gives the size, the CDN cuts to `ratio`. A photo that is wide on a desk
 * and tall on a phone also gives its `phone` cut, so phones do not download the sides they never
 * show (LCP, GK-04).
 */
export function Photo({
  image,
  ratio,
  sizes,
  className = "",
  imageClassName,
  priority,
  eager,
  phone,
}: {
  image: ImageView;
  ratio: readonly [number, number];
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  /** In a row that slides sideways: lazy loading only sees it once it is already on screen. */
  eager?: boolean;
  phone?: { ratio: readonly [number, number]; sizes: string };
}) {
  if (phone) {
    const common = { alt: image.alt.text, fill: true, quality: 60 } as const;
    const { props: tall } = getImageProps({
      ...common,
      src: croppedImage(image, phone.ratio, true).src,
      sizes: phone.sizes,
    });
    const { props: wide } = getImageProps({
      ...common,
      src: croppedImage(image, ratio, true).src,
      sizes,
      ...(priority ? ({ loading: "eager", fetchPriority: "high" } as const) : {}),
    });
    return (
      <picture className={`relative block overflow-hidden ${className}`}>
        <source media="(max-width: 63.99rem)" srcSet={tall.srcSet} sizes={tall.sizes} />
        <img
          {...wide}
          alt={image.alt.text}
          className={`object-cover ${imageClassName ?? ""}`}
          style={{
            ...wide.style,
            objectPosition: `${String(image.focalX)}% ${String(image.focalY)}%`,
          }}
        />
      </picture>
    );
  }
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <FillPhoto
        image={image}
        ratio={ratio}
        sizes={sizes}
        {...(priority ? { priority } : {})}
        {...(eager ? { eager } : {})}
        {...(imageClassName ? { className: imageClassName } : {})}
      />
    </span>
  );
}

/** Opening hours as short rows: "Salı – Pazar 12:00–22:00". */
export function Hours({ venue, className = "" }: { venue: VenueView; className?: string }) {
  const ui = uiText(venue.locale);
  const name = (day: number) =>
    new Intl.DateTimeFormat(venue.locale, { weekday: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, 0, day)),
    );
  return (
    <dl className={className}>
      {hourRows(venue.info?.hours ?? {}).map(({ from, to, text }) => (
        <div key={from} className="flex justify-between gap-6 py-2">
          <dt>{from === to ? name(from) : `${name(from)} – ${name(to)}`}</dt>
          <dd className="tabular-nums">{text ? <bdi dir="ltr">{text}</bdi> : ui.closedDay}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Status({ venue, className }: { venue: VenueView; className?: string }) {
  const say = sayer(venue.locale);
  return (
    <OpenNow
      hours={venue.info?.hours ?? {}}
      timeZone={venue.timeZone}
      locale={venue.locale}
      words={{
        open: say("Şu an açık|Open now|مفتوح الآن"),
        until: say("kapanış|until|حتى"),
        closed: say("Şu an kapalı|Closed now|مغلق الآن"),
        opens: say("açılış|opens|يفتح"),
      }}
      {...(className ? { className } : {})}
    />
  );
}

/** Address, map, phone and WhatsApp as a list of links; the theme styles the list. */
export function Contact({ venue, className = "" }: { venue: VenueView; className?: string }) {
  const ui = uiText(venue.locale);
  const info = venue.info;
  if (!info) return null;
  const map =
    info.mapUrl ??
    (info.address
      ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(info.address)}`
      : null);
  return (
    <address className={`kt-iletisim not-italic ${className}`}>
      {info.address ? <p>{info.address}</p> : null}
      {map ? (
        <a href={map} rel="noopener noreferrer">
          {ui.openMap}
        </a>
      ) : null}
      {info.phone ? (
        <a href={`tel:${info.phone}`}>
          <bdi dir="ltr">{formatPhone(info.phone)}</bdi>
        </a>
      ) : null}
      {info.whatsapp ? (
        <a href={`https://wa.me/${info.whatsapp.slice(1)}`} rel="noopener noreferrer">
          WhatsApp
        </a>
      ) : null}
    </address>
  );
}

/** Questions of the information page, opened in place. */
export function Questions({ venue, className = "" }: { venue: VenueView; className?: string }) {
  return (
    <div className={`kt-sorular ${className}`}>
      {(venue.info?.faq ?? []).map(({ q, a }) => (
        <details key={q.text}>
          <summary>{q.text}</summary>
          <p>{a.text}</p>
        </details>
      ))}
    </div>
  );
}

/**
 * The page's frame: the theme's own header with the site's links, the motion, the phone's action
 * bar and the last row (demo note, credit). The shell receives the venue without its menu: the
 * header needs the name and the languages, not two hundred products.
 */
export function HomePage({
  venue,
  shell: Shell,
  links,
  action,
  className = "",
  children,
}: {
  venue: VenueView;
  shell: ComponentType<ShellProps>;
  links: { to: string; label: string }[];
  /** The phone bar's second button, beside "Menü". */
  action: { to: `#${string}`; label: string };
  className?: string;
  children: ReactNode;
}) {
  const ui = uiText(venue.locale);
  const say = sayer(venue.locale);
  const light: VenueView = {
    ...venue,
    items: [],
    menus: [],
    stories: [],
    contexts: [],
    info: null,
  };
  return (
    <HomeNav links={links} label={say("Site menüsü|Site menu|قائمة الموقع")}>
      <Shell venue={light} view="ana">
        <main id="icerik" className={`kt-ana ${className}`}>
          {children}
        </main>
        <footer className="kt-son">
          {venue.mode === "demo" ? <p>{ui.demoNote}</p> : <span />}
          <SiteCredit className="shrink-0" />
        </footer>
        <nav aria-label={say("Kısa yollar|Shortcuts|اختصارات")} className="kt-cubuk">
          <VenueLink venue={homeVenue(venue)} to="menu">
            {ui.menu}
          </VenueLink>
          <a href={action.to}>{action.label}</a>
        </nav>
        <HomeMotion />
      </Shell>
    </HomeNav>
  );
}

/** What every request form says under its button. */
export function requestNote(say: Say): string {
  return say(
    "Mesajınız WhatsApp'ta açılır, siz gönderirsiniz. Bu sayfa hiçbir bilgi saklamaz.|Your message opens in WhatsApp and you send it. This page stores nothing.|تفتح رسالتك في واتساب وأنت من يرسلها. هذه الصفحة لا تحفظ أي بيانات.",
  );
}
