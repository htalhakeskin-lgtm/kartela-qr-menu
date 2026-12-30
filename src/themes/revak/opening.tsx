"use client";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { localTime, parseClock } from "@/platform/menu/clock";
import type { MenuView } from "@/platform/menu/view";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Revak's signature: the arcade and the day. The sky seen through the arches is the hotel's hour,
 * and the ruler under it shows which menu the kitchen serves when, with a mark on now. Room
 * service is a question of time before it is one of taste.
 */
const COPY = {
  tr: {
    greet: {
      sabah: "Günaydın",
      ogle: "İyi günler",
      aksam: "İyi akşamlar",
      gece: "İyi geceler",
      bos: "Oda servisi",
    },
    line: "Mutfak yirmi dört saat açık; liste saate göre değişir.",
    now: "şimdi",
    dial: "Sipariş için odanızdaki telefondan 9",
    ruler: "Hangi menü, hangi saatte",
  },
  en: {
    greet: {
      sabah: "Good morning",
      ogle: "Good afternoon",
      aksam: "Good evening",
      gece: "Good night",
      bos: "Room service",
    },
    line: "The kitchen never closes; the menu follows the clock.",
    now: "now",
    dial: "To order, dial 9 from your room",
    ruler: "Which menu, at what hour",
  },
};
const DAY = 24 * 60;

const SKY = {
  bos: ["#cfdcd9", "#e9dfc9"],
  sabah: ["#f2c9a0", "#f8e6cb"],
  ogle: ["#8dbfd6", "#dcebea"],
  aksam: ["#c4674a", "#efb27c"],
  gece: ["#14253d", "#2f4a63"],
} as const;

type Part = keyof typeof SKY;
const partOf = (minutes: number | null): Part =>
  minutes === null
    ? "bos"
    : minutes < 5 * 60
      ? "gece"
      : minutes < 11 * 60
        ? "sabah"
        : minutes < 17 * 60
          ? "ogle"
          : minutes < 22 * 60
            ? "aksam"
            : "gece";

/** A menu's windows cut at midnight, as [start, end] minutes. */
function pieces(menu: MenuView): [number, number][] {
  return (menu.schedule?.windows ?? []).flatMap(({ start, end }): [number, number][] => {
    const from = parseClock(start);
    const to = parseClock(end);
    return from < to
      ? [[from, to]]
      : [
          [from, DAY],
          [0, to],
        ];
  });
}

export function RevakOpening({ venue, now, place }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const minutes = now ? localTime(now, venue.timeZone).minutes : null;
  const part = partOf(minutes);
  const cover = firstCover(venue);
  const [high, low] = SKY[part];
  const timed = venue.menus.filter((menu) => (menu.schedule?.windows ?? []).length > 0);
  return (
    <section className="mx-auto max-w-[72rem] px-4 pt-6">
      <div className="revak-kemerler">
        {[0, 1, 2, 3, 4].map((arch) => (
          <div
            key={arch}
            className="revak-kemer"
            style={{ background: `linear-gradient(${high}, ${low})` }}
          >
            {arch === 2 && cover ? (
              <FillPhoto
                image={cover}
                ratio={[4, 5]}
                sizes="(min-width: 1152px) 420px, (min-width: 768px) 36vw, 90vw"
                priority
              />
            ) : (
              <svg viewBox="0 0 100 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                {part === "gece" ? (
                  <>
                    <path
                      d="M58 50a14 14 0 1 0 14 20 12 12 0 0 1-14-20Z"
                      fill="#f3e9cf"
                      opacity={arch === 1 || arch === 3 ? 1 : 0}
                    />
                    <path
                      d="M20 40h2v2h-2ZM76 90h2v2h-2ZM40 110h2v2h-2ZM84 30h2v2h-2Z"
                      fill="#f3e9cf"
                    />
                  </>
                ) : (
                  <circle
                    cx="50"
                    cy={part === "ogle" ? 60 : 150}
                    r="13"
                    fill="#fff3d6"
                    opacity={arch === 1 ? 1 : 0}
                  />
                )}
                <path
                  d={
                    arch % 2
                      ? "M0 178h22v-9h6v-22l2-6 2 6v22h8c0-16 26-16 26 0h34v51H0Z"
                      : "M0 184h34c0-20 40-20 40 0h8v-46l2-7 2 7v46h14v36H0Z"
                  }
                  fill={part === "gece" ? "#0b1828" : "#1d4a3e"}
                  opacity={part === "gece" ? 1 : 0.55}
                />
              </svg>
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <h2 className="font-display text-5xl leading-none font-semibold text-primary md:text-7xl">
          {copy.greet[part]}
        </h2>
        <p className="mt-3 text-muted-foreground md:text-lg">
          {place ? <strong className="text-foreground">{place}. </strong> : null}
          {copy.line}
        </p>
      </div>
      <div className="revak-saat mt-8" role="group" aria-label={copy.ruler}>
        <div aria-hidden="true" className="revak-cetvel">
          {[0, 6, 12, 18, 24].map((hour) => (
            <span key={hour} style={{ insetInlineStart: `${String((hour / 24) * 100)}%` }}>
              {String(hour % 24).padStart(2, "0")}
            </span>
          ))}
        </div>
        <ul>
          {timed.map((menu) => {
            const parts = pieces(menu);
            const on =
              minutes !== null && parts.some(([from, to]) => minutes >= from && minutes < to);
            return (
              <li
                key={menu.id}
                data-acik={on ? "" : undefined}
                aria-current={on ? "time" : undefined}
              >
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <T text={menu.name} page={venue.locale} className="font-semibold" />
                  <span className="tabular-nums">
                    {menu.schedule?.windows?.map(({ start, end }) => `${start}–${end}`).join(", ")}
                  </span>
                </span>
                <span aria-hidden="true" className="revak-bant">
                  {parts.map(([from, to]) => (
                    <i
                      key={from}
                      style={{
                        insetInlineStart: `${String((from / DAY) * 100)}%`,
                        width: `${String(((to - from) / DAY) * 100)}%`,
                      }}
                    />
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
        {minutes === null ? null : (
          <span
            aria-hidden="true"
            className="revak-simdi"
            style={{ insetInlineStart: `${String((minutes / DAY) * 100)}%` }}
          />
        )}
      </div>
      <p className="mt-4 text-center font-semibold text-accent">{copy.dial}</p>
    </section>
  );
}
