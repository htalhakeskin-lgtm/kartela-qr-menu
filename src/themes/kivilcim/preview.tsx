"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { kivilcimSlots } from "./slots";

/** Kivilcim's preview entry (D-36): the base row and panel. */
export function KivilcimItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={kivilcimSlots} />;
}
