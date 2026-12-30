"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { imbikSlots } from "./slots";

/** Imbik's preview entry (D-36): the base row and panel. */
export function ImbikItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={imbikSlots} />;
}
