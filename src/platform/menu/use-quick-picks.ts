"use client";

import { evaluate } from "./configurator";
import { usePicks } from "./hooks";
import { pickKey } from "./picks";
import type { ItemView } from "./view";

/** A product with its default size and default options; null when the guest must choose first. */
export function defaultSelection(item: ItemView): { priceId: string; optionIds: string[] } | null {
  if (!item.defaultPrice) return null;
  const optionIds = item.optionGroups
    .filter((group) => !group.appliesTo || group.appliesTo.includes(item.defaultPrice?.id ?? ""))
    .flatMap((group) => group.options.filter((option) => option.isDefault && option.available))
    .map((option) => option.id);
  const selection = { priceId: item.defaultPrice.id, optionIds };
  return evaluate(item, selection).problems.length === 0 ? selection : null;
}

/**
 * Seçtiklerim straight from a theme's signature (K-66: an order slip, a tray): one tap adds the
 * product as it comes, the same tap in the other direction takes it off. The list is the one the
 * bottom bar opens (REQ-013); nothing is ordered.
 */
export function useQuickPicks(venueSlug: string) {
  const { picks, add, changeQty } = usePicks(venueSlug);
  const lineOf = (item: ItemView) => {
    const selection = defaultSelection(item);
    if (!selection) return null;
    const key = pickKey(item.id, selection.priceId, selection.optionIds);
    return { selection, key, qty: picks.find((pick) => pick.key === key)?.qty ?? 0 };
  };
  return {
    qtyOf: (item: ItemView) => lineOf(item)?.qty ?? 0,
    canAdd: (item: ItemView) => defaultSelection(item) !== null,
    add: (item: ItemView) => {
      const line = lineOf(item);
      if (line) add({ itemId: item.id, ...line.selection });
    },
    remove: (item: ItemView) => {
      const line = lineOf(item);
      if (line && line.qty > 0) changeQty(line.key, -1);
    },
  };
}
