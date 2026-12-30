"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { perdeSlots } from "./slots";

/** Perde's preview entry (D-36): the base row and panel. */
export function PerdeItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={perdeSlots} />;
}
