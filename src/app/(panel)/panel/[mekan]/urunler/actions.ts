"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formWithLists } from "@/lib/form-data";
import { saveItemExtras } from "@/server/panel/item-extras";
import { createItem, saveItem } from "@/server/panel/items";

/** SCR-106 form actions; src/server/panel/items.ts validates, authorizes, audits. */
export type ItemFormState = {
  message: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string | string[]>;
  done?: string;
} | null;

const LISTS = ["alerjen", "eser", "diyet", "bolum"] as const;
const GAP_WORDS = { ingredients: "bileşen", energy: "enerji" } as const;

export async function saveItemAction(_: ItemFormState, formData: FormData): Promise<ItemFormState> {
  const fields = formWithLists(formData, LISTS);
  const creating = !fields.itemId;
  const result = creating ? await createItem(fields as never) : await saveItem(fields as never);
  if (!result.ok) {
    return {
      message: result.code === "validation" ? "Lütfen işaretli alanları düzeltin." : result.message,
      fieldErrors: result.fieldErrors,
      values: fields,
    };
  }
  revalidatePath("/panel/[mekan]/urunler", "layout");
  const slug = typeof fields.mekan === "string" ? fields.mekan : "";
  const created = result.data as { id?: string } | null;
  if (creating && created?.id && /^[a-z][a-z0-9-]{1,30}$/.test(slug)) {
    redirect(`/panel/${slug}/urunler/${created.id}?kaydedildi=1` as never);
  }
  const gaps = (result.data as { gaps?: ("ingredients" | "energy")[] } | null)?.gaps ?? [];
  return {
    message: null,
    done:
      gaps.length > 0
        ? `Kaydedildi. Yayındaki üründe eksik bilgi var: ${gaps.map((gap) => GAP_WORDS[gap]).join(", ")}.`
        : "Kaydedildi; mekânın sayfaları güncellendi.",
  };
}

export async function saveExtrasAction(
  _: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const fields = formWithLists(formData, ["yanina", "oneri"]);
  const result = await saveItemExtras(fields as never);
  if (!result.ok) {
    return {
      message: result.code === "validation" ? "Lütfen işaretli alanları düzeltin." : result.message,
      fieldErrors: result.fieldErrors,
      values: fields,
    };
  }
  revalidatePath("/panel/[mekan]/urunler", "layout");
  return { message: null, done: "Görsel ve ilişkiler kaydedildi." };
}
