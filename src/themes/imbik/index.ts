import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { imbikSlots } from "./slots";

/** Imbik theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: imbikSlots });
