"use server";

import { revalidatePath } from "next/cache";

import { formFields } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import {
  createContext,
  createContextRange,
  removeContext,
  saveContext,
} from "@/server/panel/contexts";

/** SCR-114 form actions; src/server/panel/contexts.ts validates, authorizes, audits. */
export type ContextFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  done?: string;
} | null;

const failure = (result: Fail, values: Record<string, string>): ContextFormState => ({
  message: result.code === "validation" && result.fieldErrors ? null : result.message,
  fieldErrors: result.fieldErrors,
  values,
});

const refresh = () => {
  revalidatePath("/panel/[mekan]/qr", "page");
};

export async function createContextAction(
  _: ContextFormState,
  formData: FormData,
): Promise<ContextFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await createContext(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Eklendi." };
}

export async function createRangeAction(
  _: ContextFormState,
  formData: FormData,
): Promise<ContextFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await createContextRange(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: `${String(result.data.count)} kayıt eklendi.` };
}

export async function saveContextAction(
  _: ContextFormState,
  formData: FormData,
): Promise<ContextFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await saveContext(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Kaydedildi." };
}

export async function removeContextAction(
  _: ContextFormState,
  formData: FormData,
): Promise<ContextFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await removeContext({
    venueId: fields.venueId ?? "",
    contextId: fields.contextId ?? "",
  });
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Silindi." };
}
