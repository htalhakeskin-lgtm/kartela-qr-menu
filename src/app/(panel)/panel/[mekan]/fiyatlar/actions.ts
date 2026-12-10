"use server";

import { revalidatePath } from "next/cache";

import { formFields, formWithLists } from "@/lib/form-data";
import {
  applyBulkPrices,
  previewBulkPrices,
  type PreviewLine,
  revertBulkPrices,
  type SkippedLine,
} from "@/server/panel/prices";

/** SCR-113 form actions; src/server/panel/prices.ts validates, authorizes, audits. */
export type BulkFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  /** The preview of the inputs on screen; "Uygula" appears only while they are unchanged. */
  preview?: PreviewLine[];
  /** What was entered: the form is reset after an action and refilled from these. */
  values?: Record<string, string | string[]>;
  done?: { applied: number; batchId: string };
} | null;

export async function bulkPricesAction(
  _: BulkFormState,
  formData: FormData,
): Promise<BulkFormState> {
  const fields = formWithLists(formData, ["bolum"]);
  if (fields.adim === "uygula") {
    const result = await applyBulkPrices(fields as never);
    if (!result.ok) {
      return {
        message: result.code === "validation" && result.fieldErrors ? null : result.message,
        fieldErrors: result.fieldErrors,
        values: fields,
      };
    }
    revalidatePath("/panel/[mekan]/fiyatlar", "layout");
    return { message: null, done: result.data };
  }
  const result = await previewBulkPrices(fields as never);
  if (!result.ok) {
    return {
      message: result.code === "validation" && result.fieldErrors ? null : result.message,
      fieldErrors: result.fieldErrors,
      values: fields,
    };
  }
  return { message: null, preview: result.data.lines, values: fields };
}

export type RevertFormState = {
  message: string | null;
  done?: { applied: number; skipped: SkippedLine[] };
} | null;

export async function revertPricesAction(
  _: RevertFormState,
  formData: FormData,
): Promise<RevertFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await revertBulkPrices({
    venueId: fields.venueId ?? "",
    batchId: fields.batchId ?? "",
  });
  if (!result.ok) return { message: result.message };
  revalidatePath("/panel/[mekan]/fiyatlar", "layout");
  return { message: null, done: result.data };
}
