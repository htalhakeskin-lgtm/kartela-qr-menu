"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { yosunSlots } from "./slots";

/** Yosun's preview entry (D-36): the base row and panel. */
export function YosunItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={yosunSlots} />;
}
