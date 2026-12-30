"use client";

import type { ReactNode } from "react";

import type { VenueView } from "@/platform/menu/view";
import { QuickMenu } from "@/platform/theme/base/quick-menu";

import { sezlongFrame, sezlongSlots } from "./slots";

/** Sezlong's client entry (ADR-0003): the quick menu in this theme's skeleton (K-66). */
export function SezlongQuickMenu({ venue, lead }: { venue: VenueView; lead?: ReactNode }) {
  return <QuickMenu venue={venue} lead={lead} slots={sezlongSlots} frame={sezlongFrame} />;
}
