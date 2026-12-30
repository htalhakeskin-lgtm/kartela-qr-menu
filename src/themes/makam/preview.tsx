"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { makamSlots } from "./slots";

/** Makam's preview entry (D-36): the base row and panel. */
export function MakamItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={makamSlots} />;
}
