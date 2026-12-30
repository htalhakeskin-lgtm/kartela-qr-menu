"use client";

import { useState } from "react";

import { uiText } from "@/platform/i18n/ui";
import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { ItemButton } from "@/platform/theme/base/item-parts";
import { BasePrice } from "@/platform/theme/base/price";
import { T } from "@/platform/theme/base/text";
import type { ItemListProps } from "@/platform/theme/contract";

/**
 * Kıvılcım's signature: the menu is the grill. Every kebab lies across the embers on its own
 * skewer, drawn by its cut; the "bir / bir buçuk" switch over the grill changes every price at
 * once and the skewers grow with it, which is how the portion is explained at the counter.
 */
type Meat = { fill: string; char: string; kind: "kiyma" | "kup" | "kanat" };
const MEAT: Record<string, Meat> = {
  adana: { fill: "#a8432a", char: "#6b2415", kind: "kiyma" },
  urfa: { fill: "#8e4a34", char: "#54271a", kind: "kiyma" },
  "kuzu-sis": { fill: "#a85c43", char: "#5f2e20", kind: "kup" },
  "cop-sis": { fill: "#b46b4c", char: "#643525", kind: "kup" },
  kanat: { fill: "#d98a3d", char: "#8c4a17", kind: "kanat" },
  ciger: { fill: "#7b3a33", char: "#42191a", kind: "kup" },
};

function Skewer({ slug, long }: { slug: string; long: boolean }) {
  const { fill, char, kind } = MEAT[slug] ?? {
    fill: "#a65a40",
    char: "#5c2b1e",
    kind: "kup" as const,
  };
  const count = kind === "kiyma" ? 1 : kind === "kanat" ? 5 : slug === "cop-sis" ? 11 : 7;
  const step = 420 / count;
  return (
    <svg
      viewBox="0 0 600 64"
      className="kivilcim-sis"
      data-uzun={long ? "" : undefined}
      aria-hidden="true"
    >
      <path d="M0 32H586L600 28V36L586 32" stroke="#c9c2ba" strokeWidth="5" fill="#c9c2ba" />
      <path d="M0 22H34V42H0Z" fill="#7a5b3c" />
      <g className="kivilcim-et">
        {kind === "kiyma" ? (
          <>
            <path
              d="M70 32c4-20 22-20 40-18s34-5 58-1 40-4 66 0 44-3 70 0 50-4 74 1 62-2 84 4 24 24 2 28-52 1-80 4-46 1-72 0-46 4-70 0-46 3-68 0-66 2-84-1-22-8-20-17Z"
              fill={fill}
            />
            <path
              d="M108 16l10 32M152 14l10 36M198 14l10 36M246 14l10 36M294 14l10 36M342 14l10 36M390 16l10 32M436 18l8 28"
              stroke={char}
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ) : (
          Array.from({ length: count }, (_, index) => (
            <g
              key={index}
              transform={`translate(${String(72 + index * step)} ${String(index % 2 ? 7 : 10)})`}
            >
              <rect width={step - 7} height="44" rx={kind === "kanat" ? 20 : 9} fill={fill} />
              <path
                d={`M${String(step * 0.25)} 6l5 32M${String(step * 0.58)} 6l5 32`}
                stroke={char}
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
          ))
        )}
      </g>
    </svg>
  );
}

export function Grill({ entries, venue, onOpenItem }: ItemListProps) {
  const ui = uiText(venue.locale);
  const [line, setLine] = useState(0);
  const labels = entries.find(({ item }) => item.prices.length > 1)?.item.prices ?? [];
  return (
    <div className="mt-6">
      {labels.length > 1 ? (
        <div role="group" className="mb-5 grid max-w-md grid-cols-2 border-2 border-primary">
          {labels.map((price, index) => (
            <button
              key={price.id}
              type="button"
              aria-pressed={line === index}
              onClick={() => {
                setLine(index);
              }}
              className="font-display min-h-13 px-4 text-xl text-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {price.label}
            </button>
          ))}
        </div>
      ) : null}
      <ul className="kivilcim-izgara">
        {entries.map(({ item, status }) => {
          const price = item.prices[line] ?? item.defaultPrice;
          return (
            <li key={item.id}>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="group block w-full py-5 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-8"
              >
                <span className="block overflow-hidden">
                  <Skewer slug={item.slug} long={line > 0 && item.prices.length > 1} />
                </span>
                <span className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 px-4 md:mt-0">
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="font-display text-3xl leading-tight group-hover:text-primary md:text-5xl"
                  />
                  <span className="text-xl font-bold md:text-2xl">
                    {price ? <BasePrice price={price} /> : null}
                  </span>
                  <span className="col-span-2 flex flex-wrap items-center gap-x-4 text-muted-foreground">
                    {item.description ? <T text={item.description} page={venue.locale} /> : null}
                    {item.spiceLevel > 0 ? (
                      <span className="flex items-center gap-1 text-primary">
                        <span aria-hidden="true" className="kivilcim-aci">
                          {[1, 2, 3].map((level) => (
                            <i key={level} data-dolu={level <= item.spiceLevel ? "" : undefined} />
                          ))}
                        </span>
                        {ui.spiceLevels[item.spiceLevel]}
                      </span>
                    ) : null}
                    <AvailabilityNote status={status} venue={venue} />
                  </span>
                </span>
              </ItemButton>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
