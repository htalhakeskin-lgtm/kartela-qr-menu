"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formFields } from "@/lib/form-data";
import type { Fail } from "@/lib/result";
import {
  createMenu,
  createSection,
  removeMenu,
  removeSection,
  reorderMenu,
  reorderSection,
  saveMenu,
  saveSection,
} from "@/server/panel/menus";

/** SCR-103 / SCR-104 form actions; src/server/panel/menus.ts validates, authorizes, audits. */
export type MenuFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  done?: string;
} | null;

const failure = (result: Fail, values?: Record<string, string>): MenuFormState => ({
  message:
    result.code === "validation" ? (result.fieldErrors ? null : result.message) : result.message,
  fieldErrors: result.fieldErrors,
  values,
});

const refresh = () => {
  revalidatePath("/panel/[mekan]/menuler", "layout");
};

const slugOf = (fields: Record<string, string>) =>
  /^[a-z][a-z0-9-]{1,30}$/.test(fields.mekan ?? "") ? (fields.mekan as string) : null;

export async function createMenuAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await createMenu(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/menuler/${result.data.id}` as never);
  refresh();
  return { message: null, done: "Menü eklendi." };
}

export async function saveMenuAction(_: MenuFormState, formData: FormData): Promise<MenuFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await saveMenu(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Menü kaydedildi; mekânın sayfaları güncellendi." };
}

export async function removeMenuAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await removeMenu(fields as never);
  if (!result.ok) return failure(result);
  refresh(); // before the redirect: the list must not come from the router's cache
  const slug = slugOf(fields);
  if (slug) redirect(`/panel/${slug}/menuler` as never);
  return { message: null, done: "Menü silindi." };
}

export async function moveMenuAction(_: MenuFormState, formData: FormData): Promise<MenuFormState> {
  const result = await reorderMenu(formFields(formData));
  if (!result.ok) return failure(result);
  refresh();
  return { message: null };
}

export async function createSectionAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await createSection(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Bölüm eklendi." };
}

export async function saveSectionAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const fields = formFields<Record<string, string>>(formData);
  const result = await saveSection(fields as never);
  if (!result.ok) return failure(result, fields);
  refresh();
  return { message: null, done: "Bölüm kaydedildi." };
}

export async function moveSectionAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const result = await reorderSection(formFields(formData));
  if (!result.ok) return failure(result);
  refresh();
  return { message: null };
}

export async function removeSectionAction(
  _: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  const result = await removeSection(formFields(formData));
  if (!result.ok) return failure(result);
  refresh();
  return { message: null, done: "Bölüm silindi." };
}
