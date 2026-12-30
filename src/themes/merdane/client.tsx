"use client";

import type { ReactNode } from "react";

import type { VenueView } from "@/platform/menu/view";
import { QuickMenu } from "@/platform/theme/base/quick-menu";

import { merdaneFrame, merdaneSlots } from "./slots";

/** Merdane's client entry (ADR-0003): the quick menu in this theme's skeleton (K-66). */
export function MerdaneQuickMenu({ venue, lead }: { venue: VenueView; lead?: ReactNode }) {
  return <QuickMenu venue={venue} lead={lead} slots={merdaneSlots} frame={merdaneFrame} />;
}
