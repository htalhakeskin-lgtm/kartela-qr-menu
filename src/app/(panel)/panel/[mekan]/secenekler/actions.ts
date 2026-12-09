"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formFields, formWithLists } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import { createOptionGroup, removeOptionGroup, saveOptionGroup } from "@/server/panel/options";

/** SCR-107 form actions; src/server/panel/options.ts validates, authorizes, audits. */
export type GroupFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string | string[]>;
  done?: string;
} | null;

const failure = (result: Fail, values?: Record<string, string | string[]>): GroupFormState => ({
  message: result.code === "validation" ? "Lütfen işaretli alanları düzeltin." : result.message,
  fieldErrors: result.fieldErrors,
  values,
});

const refresh = () => {
  revalidatePath("/panel/[mekan]/secenekler", "layout");
};

const slugOf = (fields: Record<string, unknown>) =>
  typeof fields.mekan === "string" && /^[a-z][a-z0-9-]{1,30}$/.test(fields.mekan)
    ? fields.mekan
    : null;

/** Every multi-value field of the group form: products, and each option row's allergen / diet chips. */
function groupFields(formData: FormData) {
  const lists = ["urun"];
  for (let row = 0; row < 30; row += 1) {
    lists.push(`secenek${String(row)}Alerjen`, `secenek${String(row)}Diyet`);
  }
  return formWithLists(formData, lists);
}

export async function createGroupAction(
  _: GroupFormState,
  formData: FormData,
): Promise<GroupFormState> {
  const fields = groupFields(formData);
  const result = await createOptionGroup(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/secenekler/${result.data.id}?yeni=1` as never);
  return { message: null, done: "Seçenek grubu eklendi." };
}

export async function saveGroupAction(
  _: GroupFormState,
  formData: FormData,
): Promise<GroupFormState> {
  const fields = groupFields(formData);
  const result = await saveOptionGroup(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Seçenek grubu kaydedildi; menü güncellendi." };
}

export async function removeGroupAction(
  _: GroupFormState,
  formData: FormData,
): Promise<GroupFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await removeOptionGroup(fields as never);
  if (!result.ok) return failure(result);
  refresh(); // before the redirect: the list must not come from the router's cache
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/secenekler` as never);
  return { message: null, done: "Seçenek grubu silindi." };
}
