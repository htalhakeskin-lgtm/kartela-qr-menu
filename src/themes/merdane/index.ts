import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { merdaneSlots } from "./slots";

/** Merdane theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: merdaneSlots });
