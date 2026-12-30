"use client";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { localTime, parseClock } from "@/platform/menu/clock";
import { FillPhoto, firstCover, ItemButton } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Peksimet's signature: the oven's departure board. Every batch of the day with its hour, the
 * next one first, and how long until it leaves the oven (BR-MST-003 times, venue clock). Without
 * a clock (the static page) the board lists the day in order.
 */
const COPY = {
  tr: {
    title: "Fırından çıkışlar",
    time: "Saat",
    what: "Ürün",
    state: "Durum",
    left: (h: number, m: number) => (h > 0 ? `${String(h)} sa ${String(m)} dk` : `${String(m)} dk`),
    out: "Rafta",
    tomorrow: "Yarın",
    hot: "Şimdi çıktı",
  },
  en: {
    title: "Leaving the oven",
    time: "Time",
    what: "Bake",
    state: "Status",
    left: (h: number, m: number) =>
      h > 0 ? `${String(h)} h ${String(m)} min` : `${String(m)} min`,
    out: "On the shelf",
    tomorrow: "Tomorrow",
    hot: "Just out",
  },
};
const FRESH_MINUTES = 30;

export function PeksimetOpening({ venue, now, statusOf, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const minutes = now ? localTime(now, venue.timeZone).minutes : null;
  const batches = venue.items
    .flatMap((item) =>
      (item.availability?.releaseTimes ?? []).map((time) => ({ item, time, at: parseClock(time) })),
    )
    .sort((a, b) => a.at - b.at);
  const upcoming = batches.filter(({ at }) => minutes === null || at > minutes);
  const done = minutes === null ? [] : batches.filter(({ at }) => at <= minutes).reverse();
  const allDone = minutes !== null && upcoming.length === 0;
  const rows = allDone ? batches : [...upcoming, ...done];
  const cover = firstCover(venue);
  const state = (at: number) => {
    if (minutes === null) return "";
    if (allDone) return copy.tomorrow;
    if (at > minutes) return copy.left(Math.floor((at - minutes) / 60), (at - minutes) % 60);
    return minutes - at <= FRESH_MINUTES ? copy.hot : copy.out;
  };
  return (
    <section className="mx-auto max-w-[72rem] px-4 pt-6 md:grid md:grid-cols-[7fr_5fr] md:gap-6 md:pt-10">
      <div className="peksimet-tahta">
        <div className="flex items-baseline justify-between gap-4 pb-3">
          <h2 className="font-display text-2xl md:text-4xl">{copy.title}</h2>
          <span className="text-xl tabular-nums">
            {minutes === null
              ? ""
              : `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`}
          </span>
        </div>
        <p aria-hidden="true" className="peksimet-satir pb-1 text-sm opacity-80">
          <span>{copy.time}</span>
          <span>{copy.what}</span>
          <span className="text-end">{copy.state}</span>
        </p>
        <ul>
          {rows.map(({ item, time, at }, index) => (
            <li
              key={`${item.id}-${time}`}
              data-siradaki={index === 0 && minutes !== null && !allDone ? "" : undefined}
              style={{ animationDelay: `${String(index * 55)}ms` }}
            >
              <ItemButton
                item={item}
                status={statusOf(item)}
                onOpenItem={onOpenItem}
                className="peksimet-satir min-h-12 w-full py-2"
              >
                <span className="peksimet-yaprak tabular-nums">{time}</span>
                <T text={item.name} page={venue.locale} className="leading-tight" />
                <span className="text-end text-sm">{state(at)}</span>
              </ItemButton>
            </li>
          ))}
        </ul>
      </div>
      {cover ? (
        <div className="relative mt-4 aspect-[4/3] md:mt-0 md:aspect-auto">
          <FillPhoto
            image={cover}
            ratio={[4, 5]}
            sizes="(min-width: 1152px) 480px, (min-width: 768px) 42vw, 100vw"
            priority
          />
        </div>
      ) : null}
    </section>
  );
}
