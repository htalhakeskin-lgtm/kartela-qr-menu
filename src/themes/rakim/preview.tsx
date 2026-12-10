"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { rakimSlots } from "./slots";

/** Rakım's preview entry (D-36): the ledger row and the recipe-card panel. */
export function RakimItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={rakimSlots} />;
}
