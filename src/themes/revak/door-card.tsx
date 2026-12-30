"use client";

import { formatMoney } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { useQuickPicks } from "@/platform/menu/use-quick-picks";
import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { isUnavailable, ItemButton } from "@/platform/theme/base/item-parts";
import { BasePrice } from "@/platform/theme/base/price";
import { T } from "@/platform/theme/base/text";
import type { ItemListProps } from "@/platform/theme/contract";

/**
 * The breakfast card guests hang on the door handle before sleep: tick what you want. A tick puts
 * the product in Seçtiklerim; the card is read out on the phone, nothing is ordered online.
 */
const COPY = {
  tr: {
    hang: "Kapıya asılan kahvaltı kartı",
    tick: "İşaretle",
    sum: "İşaretli",
    see: "Listeyi gör",
  },
  en: {
    hang: "The breakfast card for your door",
    tick: "Tick",
    sum: "Ticked",
    see: "See the list",
  },
};

export function DoorCard({ entries, venue, onOpenItem }: ItemListProps) {
  const copy = themeCopy(COPY, venue.locale);
  const { qtyOf, canAdd, add, remove } = useQuickPicks(venue.slug);
  const ticked = entries.filter(({ item }) => qtyOf(item) > 0);
  const total = ticked.reduce(
    (sum, { item }) => sum + qtyOf(item) * (item.defaultPrice?.amountMinor ?? 0),
    0,
  );
  return (
    <div className="revak-aski mt-6">
      <p className="font-display pt-2 pb-4 text-center text-2xl leading-tight">{copy.hang}</p>
      <ul>
        {entries.map(({ item, status }) => {
          const on = qtyOf(item) > 0;
          return (
            <li key={item.id} className="flex items-start gap-2 border-t border-border py-2">
              <label className="grid size-12 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  checked={on}
                  disabled={!on && (!canAdd(item) || isUnavailable(status))}
                  onChange={() => {
                    if (on) remove(item);
                    else add(item);
                  }}
                  aria-label={`${copy.tick}: ${item.name.text}`}
                  className="revak-kutu"
                />
              </label>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="flex min-h-12 min-w-0 flex-1 flex-col pt-2"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="font-display text-2xl leading-tight font-semibold"
                  />
                  {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
                </span>
                {item.description ? (
                  <T
                    text={item.description}
                    page={venue.locale}
                    className="text-muted-foreground"
                  />
                ) : null}
                <AvailabilityNote status={status} venue={venue} />
              </ItemButton>
            </li>
          );
        })}
      </ul>
      <p
        aria-live="polite"
        className="flex min-h-14 items-center justify-between gap-3 border-t border-foreground"
      >
        <span>
          {copy.sum}: <strong>{ticked.length}</strong>
          {ticked.length > 0 ? ` · ${formatMoney(total, { decimals: "auto" })}` : ""}
        </span>
        {ticked.length > 0 ? (
          <a
            href="#sectiklerim"
            className="flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
          >
            {copy.see}
          </a>
        ) : null}
      </p>
    </div>
  );
}
