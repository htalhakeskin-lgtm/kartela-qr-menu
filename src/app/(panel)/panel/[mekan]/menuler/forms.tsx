"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert, TextArea } from "@/components/panel/ui";

import {
  createMenuAction,
  createSectionAction,
  type MenuFormState,
  moveMenuAction,
  moveSectionAction,
  removeMenuAction,
  removeSectionAction,
  saveMenuAction,
  saveSectionAction,
} from "./actions";

/** SCR-103 / SCR-104 forms. Order changes by up / down buttons: keyboard and touch alike. */
const LOCALE_NAMES: Record<string, string> = {
  tr: "Türkçe",
  en: "İngilizce",
  ar: "Arapça",
  ru: "Rusça",
  de: "Almanca",
};
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

function Result({ state }: { state: MenuFormState }) {
  return (
    <>
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}
    </>
  );
}

export type MenuFormInitial = {
  id?: string;
  version?: number;
  name: Record<string, string>;
  kind: string;
  days: number[];
  windows: { start: string; end: string }[];
  outside: "dim" | "hide";
  access: "public" | "password";
  hasPassword: boolean;
  contexts: string[];
};

export function MenuForm({
  venueId,
  slug,
  locales,
  kinds,
  contexts,
  initial,
}: {
  venueId: string;
  slug: string;
  locales: string[];
  kinds: [string, string][];
  /** The venue's QR codes (SCR-114): a menu can be limited to some of them. */
  contexts: { code: string; name: string }[];
  initial: MenuFormInitial;
}) {
  const editing = Boolean(initial.id);
  const [state, action] = useActionState(editing ? saveMenuAction : createMenuAction, null);
  const value = (name: string, fallback: string) => state?.values?.[name] ?? fallback;
  const error = (name: string) => state?.fieldErrors?.[name];
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      {initial.id ? <input type="hidden" name="menuId" value={initial.id} /> : null}
      {initial.version ? <input type="hidden" name="surum" value={initial.version} /> : null}
      <Result state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        {locales.map((locale) => (
          <Field
            key={locale}
            label={`Menü adı (${LOCALE_NAMES[locale] ?? locale})`}
            name={`ad_${locale}`}
            lang={locale}
            dir={locale === "ar" ? "rtl" : undefined}
            maxLength={60}
            required={locale === "tr"}
            defaultValue={value(`ad_${locale}`, initial.name[locale] ?? "")}
            error={error(`ad_${locale}`)}
          />
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="alan-tur" className="text-sm font-medium">
          Tür
        </label>
        <select
          id="alan-tur"
          name="tur"
          defaultValue={value("tur", initial.kind)}
          className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base sm:max-w-xs"
        >
          {kinds.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Günler (hiçbiri işaretli değilse her gün)</legend>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((label, index) => {
            const day = index + 1;
            return (
              <label
                key={label}
                className="flex min-h-11 min-w-14 items-center justify-center gap-2 rounded-md border border-control-border bg-surface px-3 text-sm has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground"
              >
                <input
                  type="checkbox"
                  name={`gun${String(day)}`}
                  defaultChecked={initial.days.includes(day)}
                  className="sr-only"
                />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">
          Saat pencereleri (boşsa gün boyu; gece yarısını aşabilir, ör. 18:00–02:00)
        </legend>
        {[1, 2].map((index) => {
          const window = initial.windows[index - 1];
          return (
            <div key={index} className="grid grid-cols-2 gap-3 sm:max-w-md">
              <Field
                label={`${String(index)}. başlangıç`}
                name={`pencere${String(index)}Baslangic`}
                type="time"
                defaultValue={value(`pencere${String(index)}Baslangic`, window?.start ?? "")}
                error={error(`pencere${String(index)}Baslangic`)}
              />
              <Field
                label={`${String(index)}. bitiş`}
                name={`pencere${String(index)}Bitis`}
                type="time"
                defaultValue={value(`pencere${String(index)}Bitis`, window?.end ?? "")}
              />
            </div>
          );
        })}
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Pencere dışında</legend>
        {(
          [
            ["dim", "Soluk gösterilir, başlangıç saatiyle"],
            ["hide", "Gizlenir"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="radio"
              name="disarida"
              value={key}
              defaultChecked={initial.outside === key}
              className="size-5 accent-primary"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Erişim</legend>
        {(
          [
            ["public", "Herkese açık"],
            ["password", "Şifreli: misafir şifreyi girince açılır"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="radio"
              name="erisim"
              value={key}
              defaultChecked={value("erisim", initial.access) === key}
              className="size-5 accent-primary"
            />
            {label}
          </label>
        ))}
        <div className="sm:max-w-xs">
          <Field
            label={initial.hasPassword ? "Yeni şifre (boşsa değişmez)" : "Şifre"}
            name="sifre"
            autoComplete="off"
            maxLength={64}
            error={error("sifre")}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Şifreli menünün ürünleri kapı önü ve masa listelerinde fiyatlarıyla yine yer alır; şifre
          yalnızca dijital sunumu açar.
        </p>
      </fieldset>
      {contexts.length > 0 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">
            {"Yalnızca şu QR'larda (hiçbiri işaretli değilse her yerde)"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {contexts.map((context) => (
              <label
                key={context.code}
                className="flex min-h-11 items-center gap-2 rounded-md border border-control-border bg-surface px-3 text-sm has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground"
              >
                <input
                  type="checkbox"
                  name={`baglam_${context.code}`}
                  defaultChecked={initial.contexts.includes(context.code)}
                  className="sr-only"
                />
                {context.name}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <SubmitButton pending="Kaydediliyor…" className="self-start">
        {editing ? "Menüyü kaydet" : "Menüyü ekle"}
      </SubmitButton>
    </form>
  );
}

export function MoveButtons({
  venueId,
  idName,
  id,
  label,
  section = false,
}: {
  venueId: string;
  idName: "menuId" | "sectionId";
  id: string;
  label: string;
  section?: boolean;
}) {
  const [state, action] = useActionState(section ? moveSectionAction : moveMenuAction, null);
  return (
    <form action={action} className="flex shrink-0 gap-1">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name={idName} value={id} />
      <SubmitButton pending="…" variant="secondary" name="yon" value="up" className="min-w-11 px-0">
        <span aria-hidden="true">↑</span>
        <span className="sr-only">Yukarı taşı: {label}</span>
      </SubmitButton>
      <SubmitButton
        pending="…"
        variant="secondary"
        name="yon"
        value="down"
        className="min-w-11 px-0"
      >
        <span aria-hidden="true">↓</span>
        <span className="sr-only">Aşağı taşı: {label}</span>
      </SubmitButton>
      {state?.message ? (
        <span className="sr-only" role="alert">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}

export function RemoveMenu({
  venueId,
  slug,
  menuId,
  name,
}: {
  venueId: string;
  slug: string;
  menuId: string;
  name: string;
}) {
  const [state, action] = useActionState(removeMenuAction, null);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`"${name}" menüsü ve bütün bölümleri silinsin mi? Ürünler silinmez.`)) {
          event.preventDefault();
        }
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <input type="hidden" name="menuId" value={menuId} />
      <SubmitButton pending="Siliniyor…" variant="danger" className="self-start">
        Menüyü sil
      </SubmitButton>
      <Result state={state} />
    </form>
  );
}

export function AddSection({
  venueId,
  menuId,
  parents,
}: {
  venueId: string;
  menuId: string;
  parents: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(createSectionAction, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="menuId" value={menuId} />
      <Result state={state} />
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
        <Field
          label="Yeni bölümün adı (Türkçe)"
          name="ad_tr"
          maxLength={60}
          required
          defaultValue={state?.done ? "" : state?.values?.ad_tr}
          key={state?.done ?? "bolum"}
          error={state?.fieldErrors?.ad_tr}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="alan-ustBolum" className="text-sm font-medium">
            Üst bölüm
          </label>
          <select
            id="alan-ustBolum"
            name="ustBolum"
            className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
          >
            <option value="">Yok (ana bölüm)</option>
            {parents.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.name}
              </option>
            ))}
          </select>
        </div>
        <SubmitButton pending="Ekleniyor…">Bölüm ekle</SubmitButton>
      </div>
    </form>
  );
}

export function SectionEditor({
  venueId,
  sectionId,
  locales,
  name,
  description,
}: {
  venueId: string;
  sectionId: string;
  locales: string[];
  name: Record<string, string>;
  description: Record<string, string>;
}) {
  const [state, save] = useActionState(saveSectionAction, null);
  const [removeState, remove] = useActionState(removeSectionAction, null);
  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm">
        Düzenle<span className="sr-only">: {name.tr}</span>
      </summary>
      <div className="mt-2 flex flex-col gap-4 rounded-md bg-surface-muted p-3">
        <form action={save} className="flex flex-col gap-3">
          <input type="hidden" name="venueId" value={venueId} />
          <input type="hidden" name="sectionId" value={sectionId} />
          <Result state={state} />
          {locales.map((locale) => (
            <Field
              key={`ad_${locale}`}
              label={`Bölüm adı (${LOCALE_NAMES[locale] ?? locale})`}
              name={`ad_${locale}`}
              lang={locale}
              dir={locale === "ar" ? "rtl" : undefined}
              maxLength={60}
              required={locale === "tr"}
              defaultValue={state?.values?.[`ad_${locale}`] ?? name[locale] ?? ""}
              error={state?.fieldErrors?.[`ad_${locale}`]}
            />
          ))}
          {locales.map((locale) => (
            <TextArea
              key={`aciklama_${locale}`}
              label={`Kısa açıklama (${LOCALE_NAMES[locale] ?? locale})`}
              name={`aciklama_${locale}`}
              lang={locale}
              dir={locale === "ar" ? "rtl" : undefined}
              maxLength={240}
              rows={2}
              defaultValue={state?.values?.[`aciklama_${locale}`] ?? description[locale] ?? ""}
              error={state?.fieldErrors?.[`aciklama_${locale}`]}
            />
          ))}
          <SubmitButton pending="Kaydediliyor…" variant="secondary" className="self-start">
            Bölümü kaydet
          </SubmitButton>
        </form>
        <form
          action={remove}
          onSubmit={(event) => {
            if (!window.confirm(`"${name.tr ?? ""}" bölümü silinsin mi? Ürünler silinmez.`)) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="venueId" value={venueId} />
          <input type="hidden" name="sectionId" value={sectionId} />
          <SubmitButton pending="Siliniyor…" variant="danger">
            Bölümü sil
          </SubmitButton>
          <Result state={removeState} />
        </form>
      </div>
    </details>
  );
}
