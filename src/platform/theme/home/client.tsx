"use client";

import { type ReactNode, useEffect } from "react";

import { useNow } from "../../menu/hooks";
import type { OpeningHours } from "../../menu/types";
import type { Locale } from "../../tenant/locales";
import { localeHome, pageHref, useVenueBase } from "../base/shell";
import { openState } from "./open-state";

/** What the home page's client parts need of a venue: small, so the page's payload stays small. */
export type HomeVenue = { slug: string; locale: Locale; defaultLocale: Locale };

/** A link to one of the venue's pages ("menu", "menu#urun-x", "kesfet"), preview prefix included. */
export function VenueLink({
  venue,
  to,
  className,
  children,
}: {
  venue: HomeVenue;
  to: string;
  className?: string;
  children: ReactNode;
}) {
  const base = useVenueBase(venue.slug);
  return (
    <a
      href={pageHref(localeHome(base, venue.locale, venue.defaultLocale), to)}
      className={className}
    >
      {children}
    </a>
  );
}

/**
 * The page's motion (K-68), one observer for everything:
 * - [data-gir]: rises in when it enters the screen (home.css; --i staggers a group)
 * - [data-say]: a figure that counts up once ("2100", kept as text for readers without JavaScript)
 * - [data-sahne]: gets data-acik while on screen, so a scene runs only when somebody sees it
 * Only what is still below the fold is hidden, after hydration: the first screen never waits, and
 * without JavaScript or under prefers-reduced-motion everything simply stands there.
 */
export function HomeMotion() {
  useEffect(() => {
    const scenes = document.querySelectorAll<HTMLElement>("[data-sahne]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      for (const scene of scenes) scene.dataset.acik = "";
      return;
    }
    const below = [...document.querySelectorAll<HTMLElement>("[data-gir], [data-say]")].filter(
      (element) => {
        const { top, left } = element.getBoundingClientRect();
        // What waits further along a sideways row is reached by swiping, not by scrolling down.
        return top > window.innerHeight * 0.92 && left < window.innerWidth;
      },
    );
    for (const element of below) if (element.dataset.gir !== undefined) element.dataset.bekle = "";
    const frames = new Set<number>();
    const count = (element: HTMLElement) => {
      const target = Number.parseInt(element.dataset.say ?? "0", 10);
      const format = new Intl.NumberFormat(document.documentElement.lang);
      const start = performance.now();
      const step = (time: number) => {
        const part = Math.min(1, (time - start) / 1400);
        element.textContent = format.format(Math.round(target * (1 - (1 - part) ** 3)));
        if (part < 1) frames.add(requestAnimationFrame(step));
      };
      frames.add(requestAnimationFrame(step));
    };
    const entering = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting || !(target instanceof HTMLElement)) continue;
          entering.unobserve(target);
          delete target.dataset.bekle;
          if (target.dataset.say !== undefined) count(target);
        }
      },
      // Everything above the screen counts as reached: a fast scroll on a slow phone skips frames,
      // and what it jumped over must not stay hidden.
      { rootMargin: "1000000px 0px -8% 0px" },
    );
    for (const element of below) entering.observe(element);
    const staging = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        target.toggleAttribute("data-acik", isIntersecting);
      }
    });
    for (const scene of scenes) staging.observe(scene);
    return () => {
      entering.disconnect();
      staging.disconnect();
      for (const frame of frames) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

/** "Şu an açık · kapanış 22:00": known only in the browser, so the line keeps its room until then. */
export function OpenNow({
  hours,
  timeZone,
  words,
  locale,
  className = "",
}: {
  hours: OpeningHours;
  timeZone: string;
  words: { open: string; until: string; closed: string; opens: string };
  locale: Locale;
  className?: string;
}) {
  const now = useNow();
  const state = now ? openState(hours, now, timeZone) : null;
  const day = (weekday: number) =>
    new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, 0, weekday)),
    );
  return (
    <p
      className={`kt-durum ${className}`}
      data-durum={state ? (state.open ? "acik" : "kapali") : ""}
    >
      {state === null
        ? "\u00a0"
        : state.open
          ? `${words.open} · ${words.until} ${state.until}`
          : `${words.closed} · ${words.opens} ${state.today ? "" : `${day(state.weekday)} `}${state.opensAt}`}
    </p>
  );
}

export type RequestField = {
  name: string;
  label: string;
  type: "date" | "time" | "number" | "text" | "select";
  options?: string[];
  min?: number;
  max?: number;
  value?: string;
};

/**
 * A request written into a WhatsApp message (K-68): booking, order or question. The site neither
 * sends nor keeps anything (K-07); the guest sees the text in WhatsApp and sends it themselves.
 */
export function RequestForm({
  phone,
  subject,
  fields,
  submit,
  note,
  className = "",
  children,
}: {
  /** E.164. */
  phone: string;
  /** The message's first line. */
  subject: string;
  fields: RequestField[];
  submit: string;
  note: string;
  className?: string;
  /** Extra controls (a chosen seat): any named input joins the message as "name: value". */
  children?: ReactNode;
}) {
  const labels = new Map(fields.map((field) => [field.name, field.label]));
  return (
    <form
      className={`kt-istek ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        const lines = [...new FormData(event.currentTarget)].flatMap(([name, value]) =>
          typeof value === "string" && value.trim() !== ""
            ? [`${labels.get(name) ?? name}: ${value.trim()}`]
            : [],
        );
        const text = encodeURIComponent([subject, ...lines].join("\n"));
        window.open(`https://wa.me/${phone.slice(1)}?text=${text}`, "_blank", "noopener");
      }}
    >
      {children}
      {fields.map(({ name, label, type, options, min, max, value }) => (
        <label key={name} className={type === "text" ? "kt-istek-genis" : undefined}>
          <span>{label}</span>
          {type === "select" ? (
            <select name={name} defaultValue={value}>
              {options?.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          ) : (
            <input
              name={name}
              type={type}
              min={min}
              max={max}
              defaultValue={value}
              required={type !== "text"}
              inputMode={type === "number" ? "numeric" : undefined}
              autoComplete="off"
            />
          )}
        </label>
      ))}
      <button type="submit">{submit}</button>
      <p className="kt-istek-not">{note}</p>
    </form>
  );
}
