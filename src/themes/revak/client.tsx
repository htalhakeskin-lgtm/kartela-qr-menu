"use client";

import type { ReactNode } from "react";

import type { VenueView } from "@/platform/menu/view";
import { QuickMenu } from "@/platform/theme/base/quick-menu";

import { revakFrame, revakSlots } from "./slots";

/** Revak's client entry (ADR-0003): the quick menu in this theme's skeleton (K-66). */
export function RevakQuickMenu({ venue, lead }: { venue: VenueView; lead?: ReactNode }) {
  return <QuickMenu venue={venue} lead={lead} slots={revakSlots} frame={revakFrame} />;
}
