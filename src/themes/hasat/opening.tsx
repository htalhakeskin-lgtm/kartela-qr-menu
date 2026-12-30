"use client";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { inMonths } from "@/platform/menu/availability";
import { localTime } from "@/platform/menu/clock";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Hasat's signature: the harvest calendar. The month leads the page in the size of a masthead and
 * the field's twelve months lie under it; the crops of this month are the filled bars. The month
 * is the venue's (null before hydration: the calendar shows no "today").
 */
const COPY = {
  tr: {
    calendar: "Tarlanın takvimi",
    lead: "Koyu satırlar bu ay tarlada. Tabaktaki her şey oradan başlar.",
    before: "Bu ay",
    months: "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" "),
  },
  en: {
    calendar: "The field's calendar",
    lead: "The dark rows are in the field this month. Every plate starts there.",
    before: "This month",
    months:
      "January February March April May June July August September October November December".split(
        " ",
      ),
  },
};
const CROPS: { tr: string; en: string; from: number; to: number }[] = [
  { tr: "Pancar", en: "Beetroot", from: 10, to: 3 },
  { tr: "Yer elması", en: "Sunchoke", from: 11, to: 3 },
  { tr: "Kereviz", en: "Celeriac", from: 11, to: 3 },
  { tr: "Pırasa", en: "Leek", from: 10, to: 4 },
  { tr: "Ayva", en: "Quince", from: 10, to: 1 },
  { tr: "Bakla", en: "Broad bean", from: 4, to: 6 },
  { tr: "Domates", en: "Tomato", from: 6, to: 9 },
  { tr: "Reyhan", en: "Purple basil", from: 5, to: 9 },
  { tr: "Üzüm", en: "Grape", from: 8, to: 10 },
];

export function HasatOpening({ venue, now }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const month = now ? localTime(now, venue.timeZone).month : null;
  const cover = firstCover(venue);
  return (
    <section className="mx-auto max-w-[80rem] px-4 md:px-8">
      <div className="grid gap-6 pt-6 md:grid-cols-12 md:gap-8 md:pt-10">
        <div className="md:col-span-7">
          <p className="text-sm text-muted-foreground">{copy.before}</p>
          <p className="hasat-ay font-display mt-2" suppressHydrationWarning>
            {month ? copy.months[month - 1] : "\u00a0"}
          </p>
          {cover ? (
            <div className="relative mt-4 aspect-[3/2]">
              <FillPhoto
                image={cover}
                ratio={[3, 2]}
                sizes="(min-width: 1280px) 720px, (min-width: 768px) 58vw, 100vw"
                priority
                quality={45}
              />
            </div>
          ) : null}
        </div>
        <div className="md:col-span-5 md:pt-16">
          <h2 className="font-display text-3xl">{copy.calendar}</h2>
          <p className="mt-1 text-muted-foreground">{copy.lead}</p>
          <table className="hasat-takvim mt-5 w-full">
            <thead>
              <tr>
                <td />
                {copy.months.map((name, index) => (
                  <th
                    key={name}
                    scope="col"
                    aria-label={name}
                    data-bu-ay={month === index + 1 ? "" : undefined}
                  >
                    {index + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CROPS.map((crop) => {
                const inSeason = (value: number) => inMonths([crop], value);
                return (
                  <tr key={crop.tr} data-simdi={month !== null && inSeason(month) ? "" : undefined}>
                    <th scope="row">{themeCopy(crop, venue.locale)}</th>
                    {copy.months.map((name, index) => (
                      <td
                        key={name}
                        data-dolu={inSeason(index + 1) ? "" : undefined}
                        data-bu-ay={month === index + 1 ? "" : undefined}
                      >
                        <span aria-hidden="true" />
                        {inSeason(index + 1) ? <span className="sr-only">●</span> : null}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
