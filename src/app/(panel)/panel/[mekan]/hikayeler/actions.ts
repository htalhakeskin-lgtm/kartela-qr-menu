"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formFields, formWithLists } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import { createStory, removeStory, reorderStory, saveStory } from "@/server/panel/stories";

/** SCR-110 form actions; src/server/panel/stories.ts validates, authorizes, audits. */
export type StoryFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string | string[]>;
  done?: string;
  version?: number;
} | null;

const failure = (result: Fail, values?: Record<string, string | string[]>): StoryFormState => ({
  message:
    result.code === "validation"
      ? "Lütfen işaretli alanları düzeltin."
      : result.code === "conflict"
        ? "Hikâye siz düzenlerken değişti. Sayfayı yenileyip yeniden deneyin; yazdıklarınız bu formda duruyor."
        : result.message,
  fieldErrors: result.fieldErrors,
  values,
});

const refresh = () => {
  revalidatePath("/panel/[mekan]/hikayeler", "layout");
};

const slugOf = (fields: Record<string, unknown>) =>
  typeof fields.mekan === "string" && /^[a-z][a-z0-9-]{1,30}$/.test(fields.mekan)
    ? fields.mekan
    : null;

const LISTS = ["galeri", "urun"] as const;

export async function createStoryAction(
  _: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  const fields = formWithLists(formData, LISTS);
  const result = await createStory(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/hikayeler/${result.data.id}?kaydedildi=1` as never);
  return { message: null, done: "Hikâye eklendi." };
}

export async function saveStoryAction(
  _: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  const fields = formWithLists(formData, LISTS);
  const result = await saveStory(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return {
    message: null,
    done: "Hikâye kaydedildi; Keşfet güncellendi.",
    version: result.data.version,
  };
}

export async function removeStoryAction(
  _: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await removeStory(fields as never);
  if (!result.ok) return failure(result);
  refresh(); // before the redirect: the list must not come from the router's cache
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/hikayeler` as never);
  return { message: null, done: "Hikâye silindi." };
}

export async function moveStoryAction(
  _: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  const result = await reorderStory(formFields(formData));
  if (!result.ok) return failure(result);
  refresh();
  return { message: null };
}
