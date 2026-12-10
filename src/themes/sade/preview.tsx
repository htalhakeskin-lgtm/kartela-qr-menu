"use client";

import type { VenueView } from "@/platform/menu/view";
import { ItemPreview } from "@/platform/theme/base/item-preview";
import { baseSlots } from "@/platform/theme/base/slots";

/** Sade's preview entry (D-36): the base row and panel. */
export function SadeItemPreview({ venue }: { venue: VenueView }) {
  return <ItemPreview venue={venue} slots={baseSlots} />;
}
