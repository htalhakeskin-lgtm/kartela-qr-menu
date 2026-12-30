"use client";

import { useState } from "react";

import { themeCopy } from "@/platform/i18n/theme-copy";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Merdane's signature: the shape table. Choosing a cut draws it large, says what it is good at
 * and names the sauces it carries — the question every guest asks at the counter. The shapes are
 * drawn here; the sauces are found by slug, a sauce off the menu simply does not appear.
 */
const COPY = {
  tr: {
    title: "Kesimini seç, sosunu bul",
    stamp: ["her sabah", "07.00", "açılır"],
    carries: "Bu kesimin sosları",
    shapes: {
      tagliatelle: ["Tagliatelle", "6 mm şerit", "Tereyağlı, ince sosu bütün boyunca taşır."],
      penne: ["Penne", "Yivli boru", "Domates sosu içine dolar, yiv dışını tutar."],
      pappardelle: ["Pappardelle", "25 mm şerit", "Didiklenmiş etin altında ezilmeyen tek kesim."],
    },
  },
  en: {
    title: "Pick a shape, find its sauce",
    stamp: ["rolled", "07.00", "every day"],
    carries: "Sauces for this shape",
    shapes: {
      tagliatelle: [
        "Tagliatelle",
        "6 mm ribbon",
        "Carries a light, buttery sauce along its length.",
      ],
      penne: ["Penne", "Ridged tube", "Tomato fills the inside, the ridges hold the rest."],
      pappardelle: [
        "Pappardelle",
        "25 mm ribbon",
        "The one shape slow-cooked beef cannot flatten.",
      ],
    },
  },
};

const SHAPES = ["tagliatelle", "penne", "pappardelle"] as const;
type Shape = (typeof SHAPES)[number];
const SAUCES: Record<Shape, readonly string[]> = {
  tagliatelle: ["mantarli", "limonlu"],
  penne: ["pomodoro", "limonlu"],
  pappardelle: ["dana-ragu", "mantarli"],
};

function Drawing({ shape }: { shape: Shape }) {
  if (shape === "penne") {
    return (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden="true">
        {[
          [30, 74, -18],
          [84, 38, 12],
          [112, 86, -6],
        ].map(([x = 0, y = 0, r = 0]) => (
          <g key={x} transform={`translate(${String(x)} ${String(y)}) rotate(${String(r)})`}>
            <path d="M0 0 14-14H72L58 14H0Z" fill="currentColor" />
            <path
              d="M12-6H62M8 0H60M5 7H57"
              stroke="var(--background)"
              strokeWidth="1.6"
              fill="none"
            />
            <ellipse
              cx="65"
              cy="0"
              rx="5"
              ry="13"
              transform="rotate(26 65 0)"
              fill="var(--surface-muted)"
              stroke="currentColor"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
    );
  }
  const wide = shape === "pappardelle";
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" fill="none" aria-hidden="true">
      {(wide ? [22, 52, 82] : [16, 27, 38, 49, 60, 71, 82, 93]).map((y, index) => (
        <g key={y}>
          <path
            d={`M8 ${String(y + 6)}C40 ${String(y - 16)} 62 ${String(y + 28)} 98 ${String(y + 4)}S158 ${String(y - 14)} 192 ${String(y + (index % 2 ? 10 : 2))}`}
            stroke="currentColor"
            strokeWidth={wide ? 20 : 6}
          />
          {wide ? (
            <path
              d={`M8 ${String(y + 6)}C40 ${String(y - 16)} 62 ${String(y + 28)} 98 ${String(y + 4)}S158 ${String(y - 14)} 192 ${String(y + (index % 2 ? 10 : 2))}`}
              stroke="var(--background)"
              strokeWidth="1.2"
              strokeDasharray="10 5"
            />
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function MerdaneOpening({ venue, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const [shape, setShape] = useState<Shape>("tagliatelle");
  const cover = firstCover(venue);
  const [name, cut, note] = copy.shapes[shape];
  const sauces = SAUCES[shape].flatMap((slug) => venue.items.filter((item) => item.slug === slug));
  return (
    <section aria-label={copy.title} className="border-b-2 border-primary">
      <div className="mx-auto max-w-[72rem] md:grid md:grid-cols-2">
        <div className="relative aspect-[5/4] md:aspect-auto md:min-h-[34rem]">
          {cover ? (
            <FillPhoto
              image={cover}
              ratio={[5, 4]}
              sizes="(min-width: 1152px) 640px, (min-width: 768px) 60vw, 100vw"
              priority
            />
          ) : null}
          <p className="merdane-damga font-display" aria-hidden="true">
            <span>{copy.stamp[0]}</span>
            <span className="text-3xl leading-none">{copy.stamp[1]}</span>
            <span>{copy.stamp[2]}</span>
          </p>
        </div>
        <div className="flex flex-col justify-center px-4 pt-8 pb-8 md:px-10">
          <h2 className="font-display text-4xl leading-[1.02] text-primary md:text-6xl">
            {copy.title}
          </h2>
          <div className="mt-6 grid grid-cols-3 border-2 border-primary">
            {SHAPES.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={shape === key}
                onClick={() => {
                  setShape(key);
                }}
                className="merdane-kesim flex flex-col items-center gap-1 px-1 pt-3 pb-2 text-xs text-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:text-sm"
              >
                <span className="h-14 w-full px-2 sm:h-20">
                  <Drawing shape={key} />
                </span>
                {copy.shapes[key][0]}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-5">
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-display text-2xl">{name}</span>
              <span className="text-sm text-muted-foreground">{cut}</span>
            </p>
            <p className="mt-1">{note}</p>
            <p className="mt-4 text-sm text-muted-foreground">{copy.carries}</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {sauces.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenItem(item);
                    }}
                    className="min-h-11 border border-primary px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <T text={item.name} page={venue.locale} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
