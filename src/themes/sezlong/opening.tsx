"use client";

import { useState } from "react";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { setVenueContext } from "@/platform/menu/hooks";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Şezlong's signature: the cove from above. The guest finds their own umbrella and taps it; the
 * number stays on the page to be read out at the bar. When the panel knows that sunbed's code
 * (BR-BGL-001) the choice also becomes the page's place, exactly as if its QR had been scanned.
 */
const COPY = {
  tr: {
    title: "Hangi şemsiyenin altındasın?",
    bed: "Şezlong",
    bar: "Bar",
    pick: "Şemsiyene dokun, numaran burada kalsın.",
    chosen: "Bara bu numarayı söyle, havluna gelsin.",
    map: "Koydaki şezlonglar",
  },
  en: {
    title: "Which umbrella is yours?",
    bed: "Sunbed",
    bar: "Bar",
    pick: "Tap your umbrella and your number stays here.",
    chosen: "Tell the bar this number and it comes to your towel.",
    map: "Sunbeds on the cove",
  },
};

/** Two arcs along the water, in %: seven near the sea, seven behind them. */
const BEDS = Array.from({ length: 14 }, (_, index) => {
  const back = index >= 7;
  const column = index % 7;
  const curve = (column - 3) ** 2;
  return { x: 9 + column * 13.6, y: (back ? 80 : 60) - curve * 1.35, number: index + 1 };
});

function Umbrella({ red }: { red: boolean }) {
  const [a, b] = red ? ["#d8452b", "#fff6ea"] : ["#ffffff", "#f7b733"];
  return (
    <svg viewBox="-50 -50 100 100" className="size-full" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <path
          key={index}
          d="M0 0L-9.75 -49A50 50 0 0 1 9.75 -49Z"
          transform={`rotate(${String(index * 22.5)})`}
          fill={index % 2 ? a : b}
        />
      ))}
    </svg>
  );
}

export function SezlongOpening({ venue, place }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const [picked, setPicked] = useState<number | null>(null);
  const numbers = new Map(
    venue.contexts
      .filter(({ kind }) => kind === "sunbed")
      .map((entry) => [Number(entry.name), entry.code]),
  );
  const fromPlace = BEDS.find(({ number }) => place?.endsWith(` ${String(number)}`))?.number;
  const current = fromPlace ?? picked;
  return (
    <section>
      <h2 className="font-display mx-auto max-w-[80rem] px-4 pt-5 pb-4 text-4xl leading-none text-primary md:pt-8 md:text-7xl">
        {copy.title}
      </h2>
      <div role="group" aria-label={copy.map} className="sezlong-koy">
        <svg
          viewBox="0 0 1000 640"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <rect width="1000" height="640" fill="#f3d9ad" />
          <path d="M0 0H1000V170C860 330 690 355 500 355S140 330 0 170Z" fill="#f9ecd2" />
          <path d="M0 0H1000V130C860 300 690 325 500 325S140 300 0 130Z" fill="#7fd0cf" />
          <path d="M60 0H940C860 200 690 250 500 250S140 200 60 0Z" fill="#37adb6" />
          <path d="M210 0H790C730 110 630 150 500 150S270 110 210 0Z" fill="#127f95" />
          <path
            d="M0 0H70C74 90 40 150 0 176ZM1000 0H930C926 90 960 150 1000 176Z"
            fill="#8a7458"
          />
          <path
            d="M0 0H40C46 70 24 110 0 128ZM1000 0H960C954 70 976 110 1000 128Z"
            fill="#6f8a4a"
          />
        </svg>
        <span className="sezlong-bar">{copy.bar}</span>
        {BEDS.map(({ x, y, number }) => (
          <button
            key={number}
            type="button"
            aria-pressed={current === number}
            aria-label={`${copy.bed} ${String(number)}`}
            onClick={() => {
              setPicked(number);
              // Clears a scanned place that is no longer true, or names the new one.
              setVenueContext(numbers.get(number) ?? null);
            }}
            className="sezlong-semsiye"
            style={{ left: `${String(x)}%`, top: `${String(y)}%` }}
          >
            <Umbrella red={current === number} />
            <span className="sezlong-no">{number}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mx-auto max-w-[80rem] px-4 pt-4 text-lg">
        {current ? (
          <>
            <strong className="font-display text-2xl font-normal text-primary">
              {copy.bed} {current}
            </strong>{" "}
            {copy.chosen}
          </>
        ) : (
          copy.pick
        )}
      </p>
    </section>
  );
}
