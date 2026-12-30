"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { livarSlots } from "./slots";

/** Livar's preview entry (D-36): the base row and panel. */
export function LivarItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={livarSlots} />;
}
