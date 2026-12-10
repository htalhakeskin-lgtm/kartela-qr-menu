"use client";

import type { MenuView, VenueView } from "@/platform/menu/view";
import { SecretGate, type UnlockAction } from "@/platform/theme/base/secret-gate";

import { rakimSlots } from "./slots";

/** Rakim's password gate entry (SCR-006, D-37): the form in the venue's own shell. */
export function RakimSecretGate(props: {
  venue: VenueView;
  menu: MenuView;
  hint: string | null;
  unlock: UnlockAction;
}) {
  return <SecretGate {...props} slots={rakimSlots} />;
}
