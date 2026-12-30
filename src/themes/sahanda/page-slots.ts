import type { ExploreSlots } from "@/platform/theme/base/explore";
import { baseExploreSlots } from "@/platform/theme/base/explore-slots";
import type { InfoSlots } from "@/platform/theme/base/info";
import { baseInfoSlots } from "@/platform/theme/base/info-slots";

import { SahandaShell } from "./shell";

/** Keşfet's and Bilgi's slots, apart from slots.ts so the quick menu's code stays off them (K-44). */
export const sahandaExploreSlots: ExploreSlots = { ...baseExploreSlots, Shell: SahandaShell };
export const sahandaInfoSlots: InfoSlots = { ...baseInfoSlots, Shell: SahandaShell };
