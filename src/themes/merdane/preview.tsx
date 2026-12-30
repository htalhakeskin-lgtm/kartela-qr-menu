"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { merdaneSlots } from "./slots";

/** Merdane's preview entry (D-36): the base row and panel. */
export function MerdaneItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={merdaneSlots} />;
}
