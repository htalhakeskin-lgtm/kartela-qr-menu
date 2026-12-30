"use client";

import { useState } from "react";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import { BasePrice } from "@/platform/theme/base/price";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

import { Glass } from "./glass";

/**
 * İmbik's signature: the flavour map. The house's own alcohol-free drinks are plotted by body and
 * by bitterness; the guest chooses a place on the map instead of a name on a list. Alcohol is
 * never on it (BR-YSL-004: a price list only) — a drink with a strength is filtered out even if
 * its slug is plotted.
 */
const COPY = {
  tr: {
    title: "Canın ne tarafta?",
    lead: "Haritada bir yere dokun, bardağı gelsin. Hepsi alkolsüz.",
    axes: ["Hafif", "Yoğun", "Ferah", "Acımsı"],
    open: "Bardağı incele",
  },
  en: {
    title: "Where is your mood?",
    lead: "Tap a place on the map, meet its glass. All alcohol-free.",
    axes: ["Light", "Rich", "Fresh", "Bitter"],
    open: "See the drink",
  },
};
/** Position in %, from the left (light → rich) and from the bottom (fresh → bitter). */
export const FLAVOUR: Record<string, { x: number; y: number; colour: string; size: number }> = {
  "salatalik-tuz": { x: 17, y: 20, colour: "#8dbb5e", size: 23 },
  "nar-kekik": { x: 42, y: 44, colour: "#d3254d", size: 28 },
  "kahve-tonik": { x: 46, y: 78, colour: "#6b3a1e", size: 24 },
  "isli-cay": { x: 80, y: 71, colour: "#d3822a", size: 27 },
};

export function ImbikOpening({ venue, statusOf, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const drinks = venue.items.flatMap((item) => {
    const place = FLAVOUR[item.slug];
    return place && !item.alcohol ? [{ item, ...place }] : [];
  });
  const [chosen, setChosen] = useState(drinks[1]?.item.id ?? drinks[0]?.item.id);
  const current = drinks.find(({ item }) => item.id === chosen);
  const cover = firstCover(venue);
  return (
    <section className="mx-auto max-w-[80rem] px-4 pt-4 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
      <div>
        <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight md:text-8xl">
          {copy.title}
        </h2>
        <p className="mt-3 text-muted-foreground md:text-lg">{copy.lead}</p>
        <div className="imbik-harita mt-5">
          <span className="imbik-eksen imbik-sol">{copy.axes[0]}</span>
          <span className="imbik-eksen imbik-sag">{copy.axes[1]}</span>
          <span className="imbik-eksen imbik-alt">{copy.axes[2]}</span>
          <span className="imbik-eksen imbik-ust">{copy.axes[3]}</span>
          {drinks.map(({ item, x, y, colour, size }) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === chosen}
              onClick={() => {
                setChosen(item.id);
              }}
              className="imbik-damla"
              style={{
                insetInlineStart: `${String(x)}%`,
                bottom: `${String(y)}%`,
                width: `${String(size)}%`,
                background: colour,
                color: colour === "#8dbb5e" || colour === "#d3822a" ? "#1b0c27" : "#ffffff",
              }}
            >
              <T text={item.name} page={venue.locale} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-5 lg:mt-0">
        {current ? (
          <div aria-live="polite" className="flex items-center gap-5 rounded-lg bg-surface p-5">
            <Glass colour={current.colour} className="h-32 w-20 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <T
                text={current.item.name}
                page={venue.locale}
                className="font-display text-2xl leading-tight font-bold"
              />
              {current.item.description ? (
                <T
                  text={current.item.description}
                  page={venue.locale}
                  className="text-muted-foreground"
                />
              ) : null}
              {current.item.defaultPrice ? <BasePrice price={current.item.defaultPrice} /> : null}
              <AvailabilityNote status={statusOf(current.item)} venue={venue} />
              <button
                type="button"
                onClick={() => {
                  onOpenItem(current.item);
                }}
                className="mt-1 min-h-11 self-start font-semibold text-primary underline underline-offset-4"
              >
                {copy.open}
              </button>
            </div>
          </div>
        ) : null}
        {cover ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg lg:aspect-auto lg:min-h-80 lg:flex-1">
            <FillPhoto
              image={cover}
              ratio={[4, 5]}
              sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, 100vw"
              priority
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
