"use client";

import { useState } from "react";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { FillPhoto } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Sahanda's signature: the table is laid as the party grows. The copper pan stays in the middle;
 * every person adds a plate and a glass of tea around it, and the spread's price per person is
 * multiplied in front of them. The spread is for two or more, so the count starts at two.
 */
const COPY = {
  tr: {
    title: "Kaç kişiyiz?",
    people: "kişi",
    less: "Bir kişi azalt",
    more: "Bir kişi ekle",
    each: "kişi başı",
    total: "Sofranın tamamı",
    open: "Sofrada neler var?",
  },
  en: {
    title: "How many of us?",
    people: "people",
    less: "One fewer",
    more: "One more",
    each: "per person",
    total: "The whole table",
    open: "What is on the table?",
  },
};
const MIN = 2;
const MAX = 8;

function Setting() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <circle cx="46" cy="54" r="38" fill="#ffffff" />
      <circle cx="46" cy="54" r="32" fill="none" stroke="#1f5c9a" strokeWidth="2.5" />
      <circle cx="46" cy="54" r="22" fill="#eef4fa" />
      <circle cx="80" cy="22" r="18" fill="#ffffff" />
      <circle cx="80" cy="22" r="11" fill="#a8391b" stroke="#e9c9b8" strokeWidth="2" />
      <rect
        x="70"
        y="36"
        width="5"
        height="16"
        rx="2.5"
        transform="rotate(28 70 36)"
        fill="#b9c4cd"
      />
    </svg>
  );
}

/** The dish in the pan; the list below shows it as a named plate, not the same photo twice. */
export const ON_THE_TABLE = "menemen";

export function SahandaOpening({ venue, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const [people, setPeople] = useState(MIN);
  const spread = venue.items.find((item) => item.kind === "set") ?? venue.items[0];
  const pan = venue.items.find((item) => item.slug === ON_THE_TABLE)?.image;
  if (!spread?.defaultPrice) return null;
  const step =
    "grid size-14 place-items-center rounded-full bg-primary font-display text-3xl font-bold text-primary-foreground disabled:opacity-40";
  return (
    <section className="sahanda-ortu">
      <div className="mx-auto max-w-[72rem] md:grid md:grid-cols-[3fr_2fr] md:items-center">
        <div className="sahanda-sofra">
          {Array.from({ length: MAX }, (_, index) => (
            <span
              key={index}
              className="sahanda-kisi"
              data-var={index < people ? "" : undefined}
              style={{ rotate: `${String((360 / people) * Math.min(index, people) + 45)}deg` }}
            >
              <span>
                <Setting />
              </span>
            </span>
          ))}
          <span className="sahanda-sahan">
            <span className="relative block size-full overflow-hidden rounded-full">
              {pan ? (
                <FillPhoto
                  image={pan}
                  ratio={[1, 1]}
                  sizes="(min-width: 768px) 340px, 56vw"
                  priority
                  quality={65}
                />
              ) : null}
            </span>
          </span>
        </div>
        <div className="mx-4 mb-8 rounded-xl bg-background p-5 md:mx-6 md:my-12 md:p-8">
          <h2 className="font-display text-4xl leading-none font-extrabold text-primary md:text-6xl">
            {copy.title}
          </h2>
          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              aria-label={copy.less}
              disabled={people <= MIN}
              onClick={() => {
                setPeople(people - 1);
              }}
              className={step}
            >
              −
            </button>
            <span aria-live="polite" className="min-w-24 text-center">
              <span className="font-display text-5xl font-extrabold tabular-nums">{people}</span>{" "}
              {copy.people}
            </span>
            <button
              type="button"
              aria-label={copy.more}
              disabled={people >= MAX}
              onClick={() => {
                setPeople(people + 1);
              }}
              className={step}
            >
              +
            </button>
          </div>
          <p className="mt-4">
            <T text={spread.name} page={venue.locale} className="font-bold" /> ·{" "}
            {spread.defaultPrice.amount} {copy.each}
          </p>
          <p className="mt-1 flex items-baseline justify-between gap-4 border-t border-border pt-3">
            {copy.total}
            <strong className="font-display text-4xl font-extrabold tabular-nums">
              {formatMoney(spread.defaultPrice.amountMinor * people, { decimals: "auto" })}
            </strong>
          </p>
          <button
            type="button"
            onClick={() => {
              onOpenItem(spread);
            }}
            className="mt-2 min-h-11 font-bold text-primary underline underline-offset-4"
          >
            {copy.open}
          </button>
        </div>
      </div>
    </section>
  );
}
