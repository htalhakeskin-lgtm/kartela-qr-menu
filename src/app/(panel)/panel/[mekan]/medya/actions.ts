"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formFields } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import { removeMedia, saveMedia, uploadMedia } from "@/server/panel/media";

/** SCR-111 form actions; src/server/panel/media.ts validates, authorizes, processes, audits. */
export type MediaFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  done?: string;
} | null;

const failure = (result: Fail, values?: Record<string, string>): MediaFormState => ({
  message: result.code === "validation" && result.fieldErrors ? null : result.message,
  fieldErrors: result.fieldErrors,
  values,
});

const refresh = () => {
  revalidatePath("/panel/[mekan]/medya", "layout");
};

const slugOf = (fields: Record<string, string>) =>
  /^[a-z][a-z0-9-]{1,30}$/.test(fields.mekan ?? "") ? (fields.mekan as string) : null;

export async function uploadMediaAction(
  _: MediaFormState,
  formData: FormData,
): Promise<MediaFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await uploadMedia(fields, formData.get("dosya"));
  if (!result.ok) return failure(result, fields);
  refresh(); // before the redirect: the grid must not come from the router's cache
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/medya/${result.data.id}?yuklendi=1` as never);
  return { message: null, done: "Fotoğraf yüklendi." };
}

export async function saveMediaAction(
  _: MediaFormState,
  formData: FormData,
): Promise<MediaFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await saveMedia(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Fotoğraf kaydedildi; menü güncellendi." };
}

export async function removeMediaAction(
  _: MediaFormState,
  formData: FormData,
): Promise<MediaFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await removeMedia({
    venueId: fields.venueId ?? "",
    mediaId: fields.mediaId ?? "",
  });
  if (!result.ok) return failure(result);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/medya` as never);
  return { message: null, done: "Fotoğraf silindi." };
}
