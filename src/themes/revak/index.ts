import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { revakSlots } from "./slots";

/** Revak theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: revakSlots });
