"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { revakSlots } from "./slots";

/** Revak's preview entry (D-36): the base row and panel. */
export function RevakItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={revakSlots} />;
}
