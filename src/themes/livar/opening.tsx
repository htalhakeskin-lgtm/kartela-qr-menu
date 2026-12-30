"use client";

import { useState } from "react";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { isUnavailable } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Livar's signature: the counter and the scale. Fish sold by the kilo lie on ice with their price
 * tags; the guest picks one, moves the weight and reads what it will cost before asking. The sum
 * is an estimate and says so: the real scale is on the counter.
 */
const COPY = {
  tr: {
    title: "Balığı seç, tartalım",
    tag: "kilosu",
    weight: "Ağırlık",
    about: "Yaklaşık",
    note: "Kesin tutar tezgâhtaki tartıda çıkar.",
    people: ["tek kişilik", "iki kişilik", "üç dört kişilik"],
    detail: "Balığı incele",
  },
  en: {
    title: "Pick a fish, we weigh it",
    tag: "a kilo",
    weight: "Weight",
    about: "About",
    note: "The counter scale gives the final price.",
    people: ["for one", "for two", "for three or four"],
    detail: "See the fish",
  },
};

/** [body length, height, back colour, belly, spots] by fish; an unknown one is a plain silver fish. */
const BODY: Record<
  string,
  { rx: number; ry: number; back: string; belly: string; flat?: boolean }
> = {
  levrek: { rx: 78, ry: 22, back: "#5f7480", belly: "#dfe7ea" },
  cipura: { rx: 62, ry: 32, back: "#7d8a8d", belly: "#eef1ee" },
  lufer: { rx: 74, ry: 25, back: "#2f6683", belly: "#dcebf0" },
  kalkan: { rx: 58, ry: 44, back: "#6b5a43", belly: "#8a765a", flat: true },
};

function Fish({ slug }: { slug: string }) {
  const { rx, ry, back, belly, flat } = BODY[slug] ?? {
    rx: 70,
    ry: 26,
    back: "#667a85",
    belly: "#e2eaec",
  };
  const tail = 100 + rx;
  return (
    <svg viewBox="0 0 220 110" className="h-full w-full" aria-hidden="true">
      <path
        d={`M${String(tail - 12)} 55 ${String(tail + 32)} ${String(55 - ry * 0.85)} ${String(tail + 20)} 55 ${String(tail + 32)} ${String(55 + ry * 0.85)}Z`}
        fill={back}
      />
      <path
        d={`M${String(100 - rx * 0.2)} ${String(56 - ry)}q${String(rx * 0.4)} ${String(-ry * 0.55)} ${String(rx * 0.75)} ${String(ry * 0.5)}Z`}
        fill={back}
      />
      <ellipse cx="100" cy="55" rx={rx} ry={ry} fill={back} />
      {flat ? (
        [
          [78, 36],
          [104, 30],
          [128, 48],
          [96, 62],
          [120, 74],
          [74, 72],
          [140, 62],
        ].map(([x, y]) => (
          <circle key={`${String(x)}-${String(y)}`} cx={x} cy={y} r="4.5" fill={belly} />
        ))
      ) : (
        <path
          d={`M${String(100 - rx)} 55Q100 ${String(55 + ry * 2.05)} ${String(100 + rx)} 55Q100 ${String(55 + ry * 0.5)} ${String(100 - rx)} 55Z`}
          fill={belly}
        />
      )}
      <path
        d={`M${String(100 - rx * 0.5)} ${String(55 - ry * 0.72)}Q${String(100 - rx * 0.32)} 55 ${String(100 - rx * 0.5)} ${String(55 + ry * 0.72)}`}
        stroke="#06263d"
        strokeOpacity=".5"
        strokeWidth="2"
        fill="none"
      />
      <circle cx={100 - rx * 0.7} cy={55 - ry * 0.18} r="4.5" fill="#fff" />
      <circle cx={100 - rx * 0.7} cy={55 - ry * 0.18} r="2.4" fill="#06263d" />
    </svg>
  );
}

export function LivarOpening({ venue, statusOf, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const fish = venue.items.filter((item) => item.defaultPrice?.unit === "per_kg");
  const [chosen, setChosen] = useState<string | null>(null);
  const [grams, setGrams] = useState(800);
  const current = fish.find((item) => item.id === chosen) ?? fish[0];
  if (!current?.defaultPrice) return null;
  const cost = Math.round((current.defaultPrice.amountMinor * grams) / 1000 / 500) * 500;
  const size = grams < 700 ? copy.people[0] : grams < 1300 ? copy.people[1] : copy.people[2];
  return (
    <section className="livar-buz">
      <div className="mx-auto max-w-[76rem] px-4 pt-6 pb-8 md:pt-10">
        <h2 className="font-display text-5xl leading-[0.9] font-black md:text-8xl">{copy.title}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-x-2 gap-y-5 lg:grid-cols-4">
          {fish.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === current.id}
                onClick={() => {
                  setChosen(item.id);
                }}
                className="livar-balik relative w-full pb-1"
              >
                <span
                  className={`block aspect-[2/1] w-full ${isUnavailable(statusOf(item)) ? "opacity-60" : ""}`}
                >
                  <Fish slug={item.slug} />
                </span>
                <span className="livar-etiket">
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="font-display text-xl leading-none font-black"
                  />
                  <span className="text-sm leading-tight font-semibold text-accent tabular-nums">
                    {item.defaultPrice?.amount} <span className="font-normal">{copy.tag}</span>
                  </span>
                  <AvailabilityNote status={statusOf(item)} venue={venue} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="livar-terazi mt-8 md:grid md:grid-cols-[1fr_auto] md:items-end md:gap-10">
          <div>
            <label className="flex items-baseline justify-between gap-4" htmlFor="livar-gram">
              <span className="font-display text-2xl font-black">
                <T text={current.name} page={venue.locale} />
                {` · ${copy.weight}`}
              </span>
              <span className="tabular-nums">
                {grams} g · {size}
              </span>
            </label>
            <input
              id="livar-gram"
              type="range"
              min={300}
              max={2500}
              step={50}
              value={grams}
              aria-valuetext={`${String(grams)} g`}
              onChange={(event) => {
                setGrams(event.target.valueAsNumber);
              }}
              className="livar-kaydirici"
            />
          </div>
          <p className="mt-2 md:mt-0 md:text-end">
            <span className="text-sm">{copy.about}</span>
            <output
              htmlFor="livar-gram"
              className="font-display block text-6xl leading-none font-black tabular-nums md:text-7xl"
            >
              {formatMoney(cost, { decimals: "auto" })}
            </output>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 text-sm md:col-span-2 md:mt-0">
            {copy.note}
            <button
              type="button"
              onClick={() => {
                onOpenItem(current);
              }}
              className="min-h-11 font-semibold underline underline-offset-4"
            >
              {copy.detail}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
