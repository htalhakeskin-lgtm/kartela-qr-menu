import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { kivilcimSlots } from "./slots";

/** Kivilcim theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: kivilcimSlots });
