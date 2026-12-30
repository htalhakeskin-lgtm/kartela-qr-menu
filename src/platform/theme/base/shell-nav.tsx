"use client";

import type { ReactNode } from "react";

import { uiText } from "../../i18n/ui";
import { rememberView } from "../../menu/hooks";
import type { VenueView } from "../../menu/view";
import type { ViewMode } from "../contract";
import { OfflineSupport } from "../offline";
import { HomeLinks } from "./home-nav";
import { localeHome, menuHref, pageHref, useVenueBase, viewHref } from "./shell";

/**
 * The working half of a shell (K-66): where the name, Hızlı / Keşfet and the languages lead, the
 * skip link and offline support. A custom theme's shell draws its own header around it; every
 * link keeps a 44 px target.
 */
export function useShellNav(venue: VenueView, view: ViewMode) {
  const base = useVenueBase(venue.slug);
  const ui = uiText(venue.locale);
  const home = localeHome(base, venue.locale, venue.defaultLocale);
  const stories = venue.stories.length > 0;
  return {
    ui,
    home,
    exploreHref: stories ? pageHref(home, "kesfet") : null,
    infoHref: pageHref(home, "bilgi"),
    views: stories
      ? [
          { key: "hizli" as const, label: ui.quick, href: menuHref(home, venue) },
          { key: "kesfet" as const, label: ui.explore, href: pageHref(home, "kesfet") },
        ]
      : [],
    languages: venue.locales.map((locale) => {
      const target = localeHome(base, locale, venue.defaultLocale);
      return { locale, href: viewHref(target, view, venue) };
    }),
  };
}

/** Hızlı / Keşfet links; `className` styles each link, aria-current marks the open view. */
export function ViewLinks({
  venue,
  view,
  className,
  linkClassName,
}: {
  venue: VenueView;
  view: ViewMode;
  className?: string;
  linkClassName: string;
}) {
  const { ui, home, views } = useShellNav(venue, view);
  if (view === "ana") {
    return <HomeLinks home={home} className={className} linkClassName={linkClassName} />;
  }
  if (views.length === 0) return null;
  return (
    <nav aria-label={`${ui.quick} / ${ui.explore}`} className={className}>
      {views.map(({ key, label, href }) => (
        <a
          key={key}
          href={href}
          aria-current={view === key ? "page" : undefined}
          onClick={() => {
            rememberView(key);
          }}
          className={`flex min-h-11 min-w-11 items-center justify-center ${linkClassName}`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

export function LanguageLinks({
  venue,
  view,
  className,
  linkClassName,
}: {
  venue: VenueView;
  view: ViewMode;
  className?: string;
  linkClassName: string;
}) {
  const { ui, languages } = useShellNav(venue, view);
  if (languages.length < 2) return null;
  return (
    <nav aria-label={ui.languages} className={className}>
      {languages.map(({ locale, href }) => (
        <a
          key={locale}
          href={href}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === venue.locale ? "page" : undefined}
          className={`flex min-h-11 min-w-11 items-center justify-center ${linkClassName}`}
        >
          {locale === "tr" ? "TR" : locale === "en" ? "EN" : locale}
        </a>
      ))}
    </nav>
  );
}

export function ShellFrame({
  venue,
  className = "",
  children,
}: {
  venue: VenueView;
  className?: string;
  children: ReactNode;
}) {
  const ui = uiText(venue.locale);
  return (
    <div className={`min-h-dvh bg-background text-foreground ${className}`}>
      <a
        href="#icerik"
        className="sr-only z-50 bg-foreground text-background focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:px-4 focus:py-3"
      >
        {ui.skipToContent}
      </a>
      <OfflineSupport
        hosts={venue.hosts}
        labels={{ offline: ui.offline, lastUpdate: ui.lastUpdate }}
      />
      {children}
    </div>
  );
}
