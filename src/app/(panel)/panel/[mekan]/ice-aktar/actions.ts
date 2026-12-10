"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formFields } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import { applyImport, cancelImport, uploadImport } from "@/server/panel/imports";

/** SCR-115 form actions; src/server/panel/imports.ts validates, authorizes and writes. */
export type ImportFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  done?: { created: number; updated: number; skipped: number };
} | null;

const failure = (result: Fail): ImportFormState => ({
  message: result.code === "validation" && result.fieldErrors ? null : result.message,
  fieldErrors: result.fieldErrors,
});

const slugOf = (fields: Record<string, string>) =>
  /^[a-z][a-z0-9-]{1,30}$/.test(fields.mekan ?? "") ? (fields.mekan as string) : null;

const refresh = () => {
  revalidatePath("/panel/[mekan]/ice-aktar", "layout");
};

export async function uploadImportAction(
  _: ImportFormState,
  formData: FormData,
): Promise<ImportFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await uploadImport(fields, formData.get("dosya"));
  if (!result.ok) return failure(result);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/ice-aktar/${result.data.id}` as never);
  return { message: null };
}

export async function applyImportAction(
  _: ImportFormState,
  formData: FormData,
): Promise<ImportFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await applyImport({
    venueId: fields.venueId ?? "",
    jobId: fields.jobId ?? "",
    kip: fields.kip === "valid" ? "valid" : "all",
  });
  if (!result.ok) return failure(result);
  refresh();
  revalidatePath("/panel/[mekan]/urunler", "layout");
  return { message: null, done: result.data };
}

export async function cancelImportAction(
  _: ImportFormState,
  formData: FormData,
): Promise<ImportFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await cancelImport({ venueId: fields.venueId ?? "", jobId: fields.jobId ?? "" });
  if (!result.ok) return failure(result);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/ice-aktar` as never);
  return { message: null };
}
