"use client";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { usePicks } from "@/platform/menu/hooks";
import { useConfigurator } from "@/platform/menu/use-configurator";
import { type ItemView, t, type VenueView } from "@/platform/menu/view";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Duble's signature: the burger is stacked on the screen. The choices are the product's own option
 * groups (REQ-007), so prices, limits and sold-out extras come from the panel; an option the
 * drawing does not know still works, it only has no layer.
 */
const COPY = {
  tr: { title: "Kendin yığ", add: "Seçtiklerime ekle", open: "Bütün seçenekler" },
  en: { title: "Stack your own", add: "Add to my picks", open: "All the options" },
};

type Layer = "peynir" | "kofte" | "karamelize" | "jalapeno" | "yumurta" | "marul";
const EXTRA: Record<string, Layer> = {
  cheddar: "peynir",
  karamelize: "karamelize",
  jalapeno: "jalapeno",
  yumurta: "yumurta",
};
const PATTIES: Record<string, number> = { tek: 1, duble: 2, uclu: 3 };

const ART: Record<Layer | "ust" | "alt", { h: number; draw: React.ReactNode }> = {
  ust: {
    h: 84,
    draw: (
      <>
        <path d="M20 84C20 28 80 4 160 4s140 24 140 80Z" fill="#d9822b" />
        <path d="M20 84C22 60 34 42 52 30 44 50 44 66 46 84Z" fill="#b8641a" />
        {[
          [96, 34],
          [140, 22],
          [186, 24],
          [226, 40],
          [120, 56],
          [166, 48],
          [206, 62],
          [256, 62],
        ].map(([x = 0, y = 0]) => (
          <ellipse
            key={x}
            cx={x}
            cy={y}
            rx="7"
            ry="3.6"
            transform={`rotate(-18 ${String(x)} ${String(y)})`}
            fill="#ffeec4"
          />
        ))}
      </>
    ),
  },
  marul: {
    h: 20,
    draw: (
      <path
        d="M10 4H310Q318 10 306 14 294 24 282 14T258 14 234 14 210 14 186 14 162 14 138 14 114 14 90 14 66 14 42 14Q26 24 14 14 4 10 10 4Z"
        fill="#4f8f22"
      />
    ),
  },
  peynir: {
    h: 16,
    draw: <path d="M18 0H302L286 6 262 6 244 16 226 6H110L92 15 76 6H34Z" fill="#ff9d0a" />,
  },
  kofte: {
    h: 34,
    draw: (
      <>
        <path
          d="M22 4q8-4 20-3h238q16 0 20 6 5 12-2 22-6 5-18 5H40Q22 34 19 26 14 14 22 4Z"
          fill="#5a2a16"
        />
        <path
          d="M40 9h60M124 13h70M222 9h54M58 24h44M150 25h66M246 22h34"
          stroke="#8a4a2a"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
  },
  karamelize: {
    h: 14,
    draw: (
      <path
        d="M26 8q20-12 40 0t40 0 40 0 40 0 40 0 40 0 28 0"
        stroke="#a3560f"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
    ),
  },
  jalapeno: {
    h: 14,
    draw: [48, 104, 160, 216, 272].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy="7" rx="21" ry="6.5" fill="#3f8a1e" />
        <ellipse cx={x} cy="6" rx="12" ry="3" fill="#d5ec9a" />
      </g>
    )),
  },
  yumurta: {
    h: 20,
    draw: (
      <>
        <path d="M34 12q20-12 66-8t90-2 92 8q12 8-20 10H58Q22 20 34 12Z" fill="#fffdf4" />
        <path d="M124 6q34-16 68 0 2 8-34 8t-34-8Z" fill="#ff8a00" />
      </>
    ),
  },
  alt: { h: 40, draw: <path d="M20 0H300q4 40-40 40H60Q16 40 20 0Z" fill="#d9822b" /> },
};

function Stack({ patties, extras }: { patties: number; extras: Layer[] }) {
  // From the bottom bun up: salad, then patty + cheese as many times as chosen, then the extras.
  const up: (Layer | "alt" | "ust")[] = ["alt", "marul"];
  for (let index = 0; index < patties; index += 1) up.push("kofte", "peynir");
  up.push(...extras, "ust");
  let y = 330;
  const placed = up.map((layer, index) => {
    y -= ART[layer].h;
    return {
      layer,
      y,
      key: `${layer}-${String(up.slice(0, index).filter((l) => l === layer).length)}`,
    };
  });
  return (
    <svg viewBox="0 0 320 336" className="duble-burger" aria-hidden="true">
      {placed.map((entry) => (
        <g
          key={entry.key}
          className="duble-kat"
          style={{ transform: `translateY(${String(entry.y)}px)` }}
        >
          <g>{ART[entry.layer].draw}</g>
        </g>
      ))}
    </svg>
  );
}

function Builder({
  item,
  venue,
  onOpenItem,
}: {
  item: ItemView;
  venue: VenueView;
  onOpenItem: (item: ItemView) => void;
}) {
  const copy = themeCopy(COPY, venue.locale);
  const { selection, evaluation, toggleOption } = useConfigurator(item);
  const { add } = usePicks(venue.slug);
  const chosen = evaluation.chosen.map((option) => option.key);
  const patties = chosen.reduce((count, key) => PATTIES[key] ?? count, 2);
  const extras = chosen.flatMap((key) => EXTRA[key] ?? []);
  return (
    <section className="mx-auto max-w-[90rem] lg:grid lg:grid-cols-2 lg:items-end">
      <div className="px-4 pt-5 lg:order-2 lg:self-center lg:pe-10">
        <h2 className="duble-dev font-display">{copy.title}</h2>
        <div className="lg:hidden">
          <Stack patties={patties} extras={extras} />
        </div>
        {evaluation.groups
          .filter(({ group }) => group.key !== "menu-yap")
          .map(({ group, options }) => (
            <fieldset key={group.id} className="mt-4">
              <legend className="font-bold">
                <T text={t(group.name, venue.locale)} page={venue.locale} />
              </legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {options.map(({ option, selected, blocked }) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={!selected && blocked !== null && blocked.reason !== "group_full"}
                    onClick={() => {
                      toggleOption(option.id);
                    }}
                    className="min-h-12 border-2 border-primary px-3.5 font-semibold disabled:line-through aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                  >
                    <T text={t(option.name, venue.locale)} page={venue.locale} />
                    {option.priceDeltaMinor !== 0 ? (
                      <span className="ms-2 font-normal tabular-nums">
                        {option.priceDeltaMinor > 0 ? "+" : "−"}
                        {formatMoney(Math.abs(option.priceDeltaMinor), { decimals: "auto" })}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 pb-8">
          <output className="font-display text-4xl tabular-nums md:text-6xl">
            {formatMoney(evaluation.totalMinor, { decimals: "auto" })}
          </output>
          <button
            type="button"
            disabled={!evaluation.complete}
            onClick={() => {
              add({ itemId: item.id, ...selection });
            }}
            className="min-h-14 flex-1 bg-accent px-5 text-lg font-bold text-accent-foreground disabled:opacity-50 lg:flex-none"
          >
            {copy.add}
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenItem(item);
            }}
            className="min-h-11 font-semibold underline underline-offset-4"
          >
            {copy.open}
          </button>
        </div>
      </div>
      <div className="hidden px-8 lg:block">
        <Stack patties={patties} extras={extras} />
      </div>
    </section>
  );
}

export function DubleOpening({ venue, onOpenItem }: OpeningProps) {
  const item = venue.items.find(
    (candidate) => candidate.optionGroups.length > 0 && candidate.defaultPrice !== null,
  );
  return item ? <Builder key={item.id} item={item} venue={venue} onOpenItem={onOpenItem} /> : null;
}
