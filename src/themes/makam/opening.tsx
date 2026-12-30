"use client";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { useQuickPicks } from "@/platform/menu/use-quick-picks";
import type { ItemView } from "@/platform/menu/view";
import { isUnavailable } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Makam's signature: the meze tray. In a meyhane nobody orders meze from a list; the tray comes to
 * the table and one points. A tap on a plate puts it on the table (Seçtiklerim, single portion),
 * a second tap sends it back; the cloth under the tray keeps the count and the sum. Only the first
 * section's dishes ride the tray: never alcohol (BR-YSL-004).
 */
const COPY = {
  tr: {
    title: "Tepsi geldi, gösterin",
    lead: "Tabağa dokunun, sofraya insin. Bir daha dokunun, geri gitsin.",
    table: "Sofranızda",
    meze: "meze",
    empty: "Sofra henüz boş",
    see: "Sofrayı gör",
  },
  en: {
    title: "The tray is here, just point",
    lead: "Tap a plate to set it down. Tap again to send it back.",
    table: "On your table",
    meze: "meze",
    empty: "The table is still empty",
    see: "See the table",
  },
};

/** [base, garnish, accent] of the plate's food; unknown dishes are drawn plain. */
const FOOD: Record<string, [string, string, string]> = {
  haydari: ["#f7f4ea", "#7d9a52", "#c9d6a8"],
  fava: ["#c7c077", "#6f8f3e", "#a34a63"],
  "patlican-salatasi": ["#a99a72", "#5a4a35", "#c94b32"],
  topik: ["#c08a4c", "#6b3f1f", "#e7c98d"],
  "cerkez-tavugu": ["#e8d2ae", "#c1502a", "#8a5a34"],
  "levrek-marin": ["#eee0d6", "#cf9d92", "#8fa854"],
  zeytin: ["#7f8f3d", "#5e6c28", "#d8c25a"],
};
const PIECES = [
  [38, 40, 7],
  [58, 36, 5],
  [64, 56, 7],
  [44, 62, 6],
  [52, 49, 5],
  [34, 54, 4],
] as const;

function Plate({ item }: { item: ItemView }) {
  const [base, garnish, accent] = FOOD[item.slug] ?? ["#d9c9a5", "#8a7a55", "#b99a5e"];
  return (
    <svg viewBox="0 0 100 100" className="w-full" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#fdf7e8" />
      <circle cx="50" cy="50" r="43" fill="none" stroke="#2e6f9a" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="36" fill="#f2e8d0" />
      <path d="M22 50c-1-16 12-28 27-28s30 9 29 28-14 28-29 28-26-13-27-28Z" fill={base} />
      {PIECES.map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} fill={index % 3 === 2 ? accent : garnish} />
      ))}
    </svg>
  );
}

export function MakamOpening({ venue, statusOf }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const { qtyOf, canAdd, add, remove } = useQuickPicks(venue.slug);
  const first = venue.menus[0]?.sections[0];
  const index = new Map(venue.items.map((item) => [item.id, item]));
  const meze = (first?.items ?? [])
    .flatMap(({ itemId }) => index.get(itemId) ?? [])
    .filter((item) => !item.alcohol && canAdd(item))
    .slice(0, 7);
  const chosen = meze.filter((item) => qtyOf(item) > 0);
  const total = chosen.reduce(
    (sum, item) => sum + qtyOf(item) * (item.defaultPrice?.amountMinor ?? 0),
    0,
  );
  if (meze.length === 0) return null;
  return (
    <section className="mx-auto max-w-[72rem] px-4 pt-8 md:grid md:grid-cols-[4fr_5fr] md:items-center md:gap-10 md:pt-12">
      <div>
        <h2 className="font-display text-5xl leading-[0.95] md:text-7xl">{copy.title}</h2>
        <p className="mt-3 text-muted-foreground md:text-lg">{copy.lead}</p>
        <div aria-live="polite" className="makam-ortu mt-6 hidden md:flex">
          <TableSum />
        </div>
      </div>
      <div className="makam-tepsi mt-6 md:mt-0">
        {meze.map((item, position) => {
          const on = qtyOf(item) > 0;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              disabled={isUnavailable(statusOf(item))}
              onClick={() => {
                if (on) remove(item);
                else add(item);
              }}
              className="makam-tabak"
              data-yer={position}
            >
              <Plate item={item} />
              <span className="makam-ad">
                <T text={item.name} page={venue.locale} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="makam-ortu mt-4 md:hidden">
        <TableSum />
      </div>
    </section>
  );

  function TableSum() {
    return chosen.length === 0 ? (
      <span>{copy.empty}</span>
    ) : (
      <>
        <span>
          {copy.table}: <strong>{chosen.length}</strong> {copy.meze} ·{" "}
          <strong className="tabular-nums">{formatMoney(total, { decimals: "auto" })}</strong>
        </span>
        <a
          href="#sectiklerim"
          className="flex min-h-11 items-center font-bold underline underline-offset-4"
        >
          {copy.see}
        </a>
      </>
    );
  }
}
