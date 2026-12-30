"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";

import { peksimetSlots } from "./slots";

/** Peksimet's preview entry (D-36): the base row and panel. */
export function PeksimetItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={peksimetSlots} />;
}
