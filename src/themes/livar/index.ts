import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { livarSlots } from "./slots";

/** Livar theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: livarSlots });
