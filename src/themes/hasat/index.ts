import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { hasatSlots } from "./slots";

/** Hasat theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: hasatSlots });
