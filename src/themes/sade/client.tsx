"use client";

import type { ReactNode } from "react";

import type { VenueView } from "@/platform/menu/view";
import { QuickMenu } from "@/platform/theme/base/quick-menu";
import { baseSlots } from "@/platform/theme/base/slots";

import { sadeLook } from "./looks";
import { TezgahShowcase, tezgahSlots } from "./tezgah";

/**
 * Sade's client entry (ADR-0003): the quick menu with the base slots, or with the look's own rows
 * when the venue's look asks for price columns, opened by its showcase picture (D-39, K-62). The layout comes from the look;
 * ?yerlesim= still overrides it for review.
 */
export function SadeQuickMenu({
  venue,
  look,
  lead,
}: {
  venue: VenueView;
  look?: string;
  lead?: ReactNode;
}) {
  const config = sadeLook(look);
  return (
    <QuickMenu
      venue={venue}
      lead={lead ?? (config.priceColumns ? <TezgahShowcase venue={venue} /> : undefined)}
      slots={config.priceColumns ? tezgahSlots : baseSlots}
      layout={config.layout}
    />
  );
}
