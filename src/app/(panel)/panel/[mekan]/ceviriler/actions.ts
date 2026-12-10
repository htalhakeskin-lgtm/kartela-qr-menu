"use server";

import { revalidatePath } from "next/cache";

import { formFields } from "@/lib/form-data";
import { saveTranslations } from "@/server/panel/translations";

/** SCR-112 form action; src/server/panel/translations.ts validates, authorizes, audits. */
export type TranslationsFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  done?: string;
} | null;

export async function saveTranslationsAction(
  _: TranslationsFormState,
  formData: FormData,
): Promise<TranslationsFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await saveTranslations(fields as never);
  if (!result.ok) {
    return {
      message: result.code === "validation" && result.fieldErrors ? null : result.message,
      fieldErrors: result.fieldErrors,
      values: fields,
    };
  }
  revalidatePath("/panel/[mekan]/ceviriler", "page");
  const { changed } = result.data;
  return {
    message: null,
    done:
      changed === 0
        ? "Değişiklik yok."
        : `${String(changed)} alan kaydedildi; mekânın sayfaları güncellendi.`,
  };
}
