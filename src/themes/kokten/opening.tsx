"use client";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { uiText } from "@/platform/i18n/ui";
import { usePicks } from "@/platform/menu/hooks";
import { useConfigurator } from "@/platform/menu/use-configurator";
import { type ItemView, t, type VenueView } from "@/platform/menu/view";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Kökten's signature: the bowl fills as you choose. The choices are the bowl's own option groups
 * (REQ-007); price and allergens follow every tap. An option the drawing does not know changes
 * the price and the allergens but adds no picture.
 */
const COPY = {
  tr: {
    title: "Kâseni kur",
    add: "Seçtiklerime ekle",
    none: "Bildirilen alerjen yok",
    allergens: "Alerjen",
  },
  en: {
    title: "Build your bowl",
    add: "Add to my picks",
    none: "No declared allergens",
    allergens: "Allergens",
  },
};

const BASE: Record<string, [string, string]> = {
  karabugday: ["#8a6a45", "#5f4527"],
  pirinc: ["#dcc79a", "#b59a62"],
  yesillik: ["#6fa032", "#3f6b1f"],
};
const PROTEIN: Record<string, [string, string, "daire" | "kup" | "mercek"]> = {
  nohut: ["#e2b05a", "#b27a24", "daire"],
  tofu: ["#f3dfb3", "#c98d3c", "kup"],
  mercimek: ["#7d8a3a", "#4f5a1e", "mercek"],
};
const SAUCE: Record<string, string> = { tahin: "#f6e7c6", nar: "#7d1230", fistik: "#c0601c" };

/** Grains scattered over the base wedge; fixed positions, drawn the same on server and client. */
const GRAINS = Array.from({ length: 26 }, (_, index) => ({
  x: 78 + ((index * 53) % 118),
  y: 176 + ((index * 37) % 96),
}));
const SPOTS = [
  [0, 0],
  [26, 6],
  [52, -2],
  [12, 24],
  [38, 28],
  [62, 22],
  [26, 48],
  [50, 48],
] as const;

function Bowl({ chosen }: { chosen: string[] }) {
  const base = chosen.find((key) => key in BASE);
  const proteins = chosen.filter((key) => key in PROTEIN).slice(0, 2);
  const sauce = chosen.find((key) => key in SAUCE);
  const [fill, grain] = BASE[base ?? ""] ?? ["#cfe08a", "#a0be2e"];
  return (
    <svg viewBox="0 0 400 400" className="kokten-kase" aria-hidden="true">
      <circle cx="200" cy="206" r="190" fill="#1c2a0a" />
      <circle cx="200" cy="198" r="190" fill="#fbf7e6" />
      <clipPath id="kokten-ic">
        <circle cx="200" cy="198" r="164" />
      </clipPath>
      <g clipPath="url(#kokten-ic)">
        <circle cx="200" cy="198" r="164" fill="#4f8026" />
        <path d="M200 198 20 120v260h190Z" fill={fill} />
        {GRAINS.map(({ x, y }) => (
          <ellipse
            key={`${String(x)}-${String(y)}`}
            cx={x}
            cy={y}
            rx="6"
            ry="3.4"
            transform={`rotate(${String((x * 7) % 180)} ${String(x)} ${String(y)})`}
            fill={grain}
          />
        ))}
        {/* What every bowl has: sweet potato, avocado, beetroot. */}
        {[
          [214, 54],
          [252, 66],
          [226, 92],
          [268, 104],
        ].map(([x, y]) => (
          <rect
            key={x}
            x={x}
            y={y}
            width="34"
            height="30"
            rx="7"
            fill="#e8762c"
            stroke="#b9520f"
            strokeWidth="3"
          />
        ))}
        {[0, 1, 2, 3].map((slice) => (
          <path
            key={slice}
            d="M66 142C74 84 118 56 160 58 128 76 100 104 92 152Z"
            transform={`translate(${String(slice * 17)} ${String(slice * 8)})`}
            fill="#dbe88a"
            stroke="#6f8f22"
            strokeWidth="6"
          />
        ))}
        {[
          [318, 176],
          [336, 214],
          [300, 214],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="24" fill="#8c1848" />
            <circle cx={x} cy={y} r="13" fill="none" stroke="#c94b7c" strokeWidth="3" />
          </g>
        ))}
        {proteins.map((key, index) => {
          const [body, edge, form] = PROTEIN[key] ?? ["", "", "daire"];
          const [ox, oy] = proteins.length === 1 ? [212, 258] : index ? [276, 250] : [188, 276];
          return (
            <g key={key} className="kokten-dus">
              {SPOTS.map(([dx, dy]) =>
                form === "kup" ? (
                  <rect
                    key={`${String(dx)}-${String(dy)}`}
                    x={ox + dx - 11}
                    y={oy + dy - 11}
                    width="23"
                    height="22"
                    rx="4"
                    fill={body}
                    stroke={edge}
                    strokeWidth="4"
                  />
                ) : (
                  <ellipse
                    key={`${String(dx)}-${String(dy)}`}
                    cx={ox + dx}
                    cy={oy + dy}
                    rx="13"
                    ry={form === "daire" ? 12 : 7}
                    fill={body}
                    stroke={edge}
                    strokeWidth="3"
                  />
                ),
              )}
            </g>
          );
        })}
        {sauce ? (
          <path
            key={sauce}
            className="kokten-dus"
            d="M112 214q34-34 60 0t58-6 56 6 34-30M132 250q34-30 60 0t60-4 48 8"
            fill="none"
            stroke={SAUCE[sauce]}
            strokeWidth="9"
            strokeLinecap="round"
          />
        ) : null}
      </g>
    </svg>
  );
}

function Builder({ item, venue }: { item: ItemView; venue: VenueView }) {
  const copy = themeCopy(COPY, venue.locale);
  const ui = uiText(venue.locale);
  const { selection, evaluation, toggleOption } = useConfigurator(item);
  const { add } = usePicks(venue.slug);
  return (
    <section className="mx-auto max-w-[80rem] px-4 pt-4 pb-10 lg:grid lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-12">
      <div>
        <h2 className="font-display text-[clamp(2.25rem,10vw,5.5rem)] leading-none font-bold tracking-tight">
          {copy.title}
        </h2>
        <Bowl chosen={evaluation.chosen.map((option) => option.key)} />
      </div>
      <div>
        {evaluation.groups.map(({ group, options }) => (
          <fieldset key={group.id} className="mt-4">
            <legend className="font-bold">
              <T text={t(group.name, venue.locale)} page={venue.locale} />
              {group.max > 1 ? <span className="font-normal"> · {group.max}</span> : null}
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
                  className="min-h-12 rounded-full bg-surface px-4 font-semibold disabled:line-through aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  <T text={t(option.name, venue.locale)} page={venue.locale} />
                  {option.priceDeltaMinor > 0 ? (
                    <span className="ms-2 font-normal tabular-nums">
                      +{formatMoney(option.priceDeltaMinor, { decimals: "auto" })}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <p aria-live="polite" className="mt-5">
          {evaluation.allergens.length > 0
            ? `${copy.allergens}: ${evaluation.allergens.map((code) => ui.allergenNames[code]).join(", ")}`
            : copy.none}
        </p>
        <div className="mt-3 flex items-center gap-5">
          <output className="font-display text-3xl font-bold tabular-nums md:text-5xl">
            {formatMoney(evaluation.totalMinor, { decimals: "auto" })}
          </output>
          <button
            type="button"
            disabled={!evaluation.complete}
            onClick={() => {
              add({ itemId: item.id, ...selection });
            }}
            className="min-h-14 flex-1 rounded-full bg-primary px-5 text-lg font-bold text-primary-foreground disabled:opacity-50"
          >
            {copy.add}
          </button>
        </div>
      </div>
    </section>
  );
}

export function KoktenOpening({ venue }: OpeningProps) {
  const item = venue.items.find(
    (candidate) => candidate.optionGroups.length > 1 && candidate.defaultPrice !== null,
  );
  return item ? <Builder key={item.id} item={item} venue={venue} /> : null;
}
