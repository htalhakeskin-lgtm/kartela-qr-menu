"use client";

import { useState } from "react";

import { formatMoney } from "@/lib/format";
import { businessDate } from "@/platform/menu/availability";
import { useQuickPicks } from "@/platform/menu/use-quick-picks";
import type { ItemView } from "@/platform/menu/view";
import { FillPhoto, firstCover, isUnavailable } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * The counter of the "tezgah" look (K-66): the pot in the window and a steel tray under it. Each
 * compartment holds one dish of a part of the menu — today's pot, soup, rice, dessert — and a tap
 * puts the next dish in it, the way a tray is filled along a lokanta's glass. The sum follows;
 * the whole tray goes to Seçtiklerim.
 */
const COPY = {
  tr: {
    title: "Tepsini doldur",
    lead: "Göze dokun, sıradaki yemek gelsin.",
    next: "Değiştir",
    total: "Tepsi",
    add: "Tepsiyi seçtiklerime ekle",
    done: "Eklendi",
    today: "Bugünün yemeği",
  },
  en: {
    title: "Fill your tray",
    lead: "Tap a compartment for the next dish.",
    next: "Change",
    total: "Tray",
    add: "Add the tray to my picks",
    done: "Added",
    today: "Dish of the day",
  },
  ar: {
    title: "املأ صينيتك",
    lead: "المس الخانة ليأتي الطبق التالي.",
    next: "تغيير",
    total: "الصينية",
    add: "أضف الصينية إلى اختياراتي",
    done: "تمت الإضافة",
    today: "طبق اليوم",
  },
};

export function TezgahOpening({ venue, now, statusOf }: OpeningProps) {
  const copy = COPY[venue.locale === "tr" || venue.locale === "ar" ? venue.locale : "en"];
  const { canAdd, add } = useQuickPicks(venue.slug);
  const [turns, setTurns] = useState<Record<string, number>>({});
  const [added, setAdded] = useState(false);
  const items = new Map(venue.items.map((item) => [item.id, item]));
  const usable = (ids: string[]): ItemView[] =>
    [...new Set(ids)].flatMap((id) => {
      const item = items.get(id);
      return item && item.kind !== "drink" && canAdd(item) && !isUnavailable(statusOf(item))
        ? [item]
        : [];
    });

  const daily = venue.menus.find((menu) => menu.kind === "daily");
  // The day is known in the browser only (ADR-0005): the static page shows the first dish listed.
  const today = now ? businessDate(now, venue.timeZone) : daily?.daily[0]?.onDate;
  const pots = usable(
    (daily?.daily ?? []).filter(({ onDate }) => onDate === today).map(({ itemId }) => itemId),
  );
  const sections = venue.menus.flatMap((menu) =>
    menu.sections
      .map((section) => ({ section, dishes: usable(section.items.map(({ itemId }) => itemId)) }))
      .filter(({ dishes }) => dishes.length > 0),
  );
  const parts = [
    ...(pots.length > 0 ? [{ key: "gunun", name: null, dishes: pots }] : []),
    ...[sections[0], sections[2], sections.at(-1)].flatMap((entry) =>
      entry ? [{ key: entry.section.id, name: entry.section.name, dishes: entry.dishes }] : [],
    ),
  ];
  const tray = parts.flatMap((part) => {
    const dish = part.dishes[(turns[part.key] ?? 0) % part.dishes.length];
    return dish ? [{ ...part, dish }] : [];
  });
  const total = tray.reduce((sum, { dish }) => sum + (dish.defaultPrice?.amountMinor ?? 0), 0);
  const cover = firstCover(venue);

  return (
    <section className="lg:grid lg:grid-cols-2">
      {cover ? (
        <div className="relative aspect-[4/3] max-h-[44svh] w-full lg:aspect-auto lg:max-h-none lg:min-h-[32rem]">
          <FillPhoto
            image={cover}
            ratio={[4, 3]}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
          />
        </div>
      ) : null}
      <div className="sade-tezgah px-4 py-6 lg:flex lg:flex-col lg:justify-center lg:px-12">
        <h2 className="text-4xl leading-none font-semibold tracking-tight md:text-6xl">
          {copy.title}
        </h2>
        <p className="mt-2 text-muted-foreground">{copy.lead}</p>
        <div className="sade-tepsi mt-4 max-w-[38rem]">
          {tray.map(({ key, name, dish, dishes }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTurns({ ...turns, [key]: (turns[key] ?? 0) + 1 });
                setAdded(false);
              }}
              className="sade-goz"
            >
              <span className="text-xs">
                {name ? <T text={name} page={venue.locale} /> : copy.today}
              </span>
              <span key={dish.id} aria-live="polite" className="sade-yemek">
                <T
                  text={dish.name}
                  page={venue.locale}
                  className="text-lg leading-tight font-semibold md:text-xl"
                />
                <span dir="ltr" className="tabular-nums">
                  {dish.defaultPrice?.amount}
                </span>
              </span>
              {dishes.length > 1 ? (
                <span className="text-xs font-semibold underline underline-offset-4">
                  {copy.next}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="mt-4 flex max-w-[38rem] flex-wrap items-center justify-between gap-3">
          <p>
            {copy.total}{" "}
            <strong dir="ltr" className="text-3xl font-semibold tabular-nums">
              {formatMoney(total, { decimals: "auto" })}
            </strong>
          </p>
          <button
            type="button"
            disabled={added}
            onClick={() => {
              for (const { dish } of tray) add(dish);
              setAdded(true);
            }}
            className="min-h-12 bg-accent px-5 font-semibold text-accent-foreground"
          >
            {added ? copy.done : copy.add}
          </button>
        </div>
      </div>
    </section>
  );
}
