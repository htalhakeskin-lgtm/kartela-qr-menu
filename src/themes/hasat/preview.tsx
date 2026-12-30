"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { hasatSlots } from "./slots";

/** Hasat's preview entry (D-36): the base row and panel. */
export function HasatItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={hasatSlots} />;
}
