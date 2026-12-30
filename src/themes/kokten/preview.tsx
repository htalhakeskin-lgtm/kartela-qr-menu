"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { koktenSlots } from "./slots";

/** Kokten's preview entry (D-36): the base row and panel. */
export function KoktenItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={koktenSlots} />;
}
