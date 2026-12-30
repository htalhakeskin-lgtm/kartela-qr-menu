"use client";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { useQuickPicks } from "@/platform/menu/use-quick-picks";
import type { ItemView } from "@/platform/menu/view";
import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { ItemButton } from "@/platform/theme/base/item-parts";
import { T } from "@/platform/theme/base/text";
import type { ItemListProps } from "@/platform/theme/contract";

/**
 * Yosun's signature: the paper slip of a sushi counter. Nigiri is sold by the piece, so the guest
 * writes a number next to each one; the slip adds them up and hands them to Seçtiklerim, which
 * the waiter reads. Each piece is drawn by its fish; an unknown one gets a plain topping.
 */
const COPY = {
  tr: {
    slip: "Sipariş fişi",
    pieces: "adet",
    total: "Toplam",
    show: "Fişi ustaya göster",
    less: "Azalt",
    more: "Artır",
    empty: "Yanına kaç adet istediğinizi yazın.",
  },
  en: {
    slip: "Order slip",
    pieces: "pcs",
    total: "Total",
    show: "Show the slip to the chef",
    less: "Less",
    more: "More",
    empty: "Write how many you would like next to each.",
  },
};

const TOPPING: Record<string, [string, string]> = {
  "somon-nigiri": ["#f0743e", "#fbc6a5"],
  "ton-nigiri": ["#a51f2d", "#cf5a62"],
  "levrek-nigiri": ["#efe3da", "#d9a49a"],
  "karides-nigiri": ["#f6a083", "#fff1e6"],
  tamago: ["#f3c33f", "#dca01f"],
};

function Nigiri({ item }: { item: ItemView }) {
  const [fill, vein] = TOPPING[item.slug] ?? ["#cfcabf", "#a9a398"];
  return (
    <svg viewBox="0 0 96 56" className="h-12 w-20 shrink-0" aria-hidden="true">
      <path
        d="M14 34c0-9 14-12 34-12s34 3 34 12-6 17-34 17S14 43 14 34Z"
        fill="#fffdf6"
        stroke="#cbbfa8"
      />
      <path
        d="M4 31C6 14 26 6 50 6s40 8 42 22c1 8-8 4-18 2-16-3-32-3-46 0-12 3-25 8-24 1Z"
        fill={fill}
      />
      <path
        d="M22 13l-8 14M38 9l-9 17M55 8l-8 16M71 11l-6 15"
        stroke={vein}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {item.slug === "tamago" ? <path d="M42 6h12v44H42z" fill="#17201c" /> : null}
    </svg>
  );
}

export function OrderSlip({ entries, venue, onOpenItem }: ItemListProps) {
  const copy = themeCopy(COPY, venue.locale);
  const { qtyOf, canAdd, add, remove } = useQuickPicks(venue.slug);
  const pieces = entries.reduce((sum, { item }) => sum + qtyOf(item), 0);
  const total = entries.reduce(
    (sum, { item }) => sum + qtyOf(item) * (item.defaultPrice?.amountMinor ?? 0),
    0,
  );
  const step =
    "flex size-11 items-center justify-center rounded-full border border-current text-xl disabled:opacity-30";
  return (
    <div className="yosun-fis mt-6">
      <p className="flex justify-between border-b border-current pb-2 text-sm">
        <span>{copy.slip}</span>
        <span className="tabular-nums">
          {pieces} {copy.pieces}
        </span>
      </p>
      <ul>
        {entries.map(({ item, status }) => (
          <li
            key={item.id}
            className="flex items-center gap-2 border-b border-dashed border-current py-2"
          >
            <ItemButton
              item={item}
              status={status}
              onOpenItem={onOpenItem}
              className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center gap-x-4 sm:flex-nowrap"
            >
              <Nigiri item={item} />
              <span className="flex min-w-0 flex-1 flex-col">
                <T text={item.name} page={venue.locale} className="font-semibold" />
                <span className="text-sm tabular-nums">{item.defaultPrice?.amount}</span>
                <AvailabilityNote status={status} venue={venue} />
              </span>
            </ItemButton>
            <button
              type="button"
              className={step}
              disabled={qtyOf(item) === 0}
              aria-label={`${copy.less}: ${item.name.text}`}
              onClick={() => {
                remove(item);
              }}
            >
              −
            </button>
            <span className="yosun-sayi" aria-live="polite">
              {qtyOf(item) || ""}
            </span>
            <button
              type="button"
              className={step}
              disabled={!canAdd(item) || Boolean(status?.soldOut)}
              aria-label={`${copy.more}: ${item.name.text}`}
              onClick={() => {
                add(item);
              }}
            >
              +
            </button>
          </li>
        ))}
      </ul>
      {pieces > 0 ? (
        <a
          href="#sectiklerim"
          className="mt-4 flex min-h-12 items-center justify-between gap-4 bg-[#16201c] px-4 font-semibold text-[#fffdf6]"
        >
          <span>{copy.show}</span>
          <span className="tabular-nums">{formatMoney(total, { decimals: "auto" })}</span>
        </a>
      ) : (
        <p className="pt-4 text-sm">{copy.empty}</p>
      )}
    </div>
  );
}
