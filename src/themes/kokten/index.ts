import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { koktenSlots } from "./slots";

/** Kokten theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: koktenSlots });
