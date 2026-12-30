import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { yosunSlots } from "./slots";

/** Yosun theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: yosunSlots });
