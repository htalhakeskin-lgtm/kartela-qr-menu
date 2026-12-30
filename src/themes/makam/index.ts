import { defineTheme } from "@/platform/theme/contract";

import meta from "./meta";
import { makamSlots } from "./slots";

/** Makam theme module (ADR-0003, K-66). */
export default defineTheme({ ...meta, slots: makamSlots });
