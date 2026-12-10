"use client";

import { type ReactNode, useActionState, useRef } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert, TextArea } from "@/components/panel/ui";
import { LOCALE_NAMES } from "@/config/locale-names";

import { type ItemFormState, saveItemAction } from "./actions";
import { PreviewButton } from "./preview-dialog";

/**
 * SCR-106, first tabs as sections of one form: general, prices, product information, sections.
 * After a failed save the submitted values come back, so nothing typed is lost.
 */

export type ItemInitial = {
  id: string | null;
  version: number | null;
  text: Record<string, string>; // ad_tr, aciklama_en, bilesen_tr …
  kind: string;
  status: string;
  allergens: string[];
  mayContain: string[];
  diets: string[];
  spice: number;
  energy: string;
  portion: string;
  volume: string;
  prices: { unit: string; label: string; amount: string; isDefault: boolean }[];
  sectionIds: string[];
};

type Options = {
  kinds: [string, string][];
  statuses: [string, string][];
  units: [string, string][];
  allergens: [string, string][];
  diets: [string, string][];
  spice: string[];
  sections: { id: string; label: string }[];
  rows: number;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-lg border border-border bg-surface p-4 md:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden="true" className="text-base font-semibold">
        {title}
      </h2>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </fieldset>
  );
}

function Chips({
  name,
  options,
  checked,
}: {
  name: string;
  options: [string, string][];
  checked: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([value, label]) => (
        <label
          key={value}
          className="flex min-h-11 items-center gap-2 rounded-full border border-control-border bg-surface px-3 text-sm has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground"
        >
          <input
            type="checkbox"
            name={name}
            value={value}
            defaultChecked={checked.includes(value)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </div>
  );
}

function Select({
  label,
  name,
  options,
  value,
}: {
  label: string;
  name: string;
  options: [string, string][];
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`alan-${name}`} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={`alan-${name}`}
        name={name}
        defaultValue={value}
        className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ItemForm({
  venueId,
  slug,
  locales,
  initial,
  options,
}: {
  venueId: string;
  slug: string;
  locales: string[];
  initial: ItemInitial;
  options: Options;
}) {
  const [state, action] = useActionState<ItemFormState, FormData>(saveItemAction, null);
  const form = useRef<HTMLFormElement>(null);
  const sent = state?.values;
  const str = (name: string, fallback: string) => {
    const value = sent?.[name];
    return typeof value === "string" ? value : fallback;
  };
  const listOf = (name: string, fallback: string[]) => {
    const value = sent?.[name];
    return Array.isArray(value) ? value : fallback;
  };
  const error = (name: string) => state?.fieldErrors?.[name];
  const translated = (prefix: string, label: string, max: number, area = false) =>
    locales.map((locale) => {
      const props = {
        label: `${label} (${LOCALE_NAMES[locale] ?? locale})`,
        name: `${prefix}_${locale}`,
        lang: locale,
        dir: locale === "ar" ? ("rtl" as const) : undefined,
        maxLength: max,
        defaultValue: str(`${prefix}_${locale}`, initial.text[`${prefix}_${locale}`] ?? ""),
        error: error(`${prefix}_${locale}`),
      };
      return area ? (
        <TextArea key={props.name} rows={3} {...props} />
      ) : (
        <Field key={props.name} required={locale === "tr" && prefix === "ad"} {...props} />
      );
    });

  return (
    <form ref={form} action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      {initial.id ? <input type="hidden" name="itemId" value={initial.id} /> : null}
      {initial.version ? <input type="hidden" name="surum" value={initial.version} /> : null}
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}

      <Section title="Genel">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Tür" name="tur" options={options.kinds} value={str("tur", initial.kind)} />
          <Select
            label="Durum"
            name="durum"
            options={options.statuses}
            value={str("durum", initial.status)}
          />
        </div>
        {translated("ad", "Ad", 80)}
        {translated("aciklama", "Kısa tanım", 400, true)}
      </Section>

      <Section title="Fiyatlar">
        <p className="text-sm text-muted-foreground">
          Tutarlar KDV dahil, kuruşlu olabilir (12,50). Seçili satır menüde gösterilen fiyattır.
        </p>
        <ul className="flex flex-col gap-3">
          {Array.from({ length: options.rows }, (_, index) => {
            const row = initial.prices[index];
            const defaultChecked =
              str("varsayilan", initial.prices.findIndex((price) => price.isDefault).toString()) ===
              String(index);
            return (
              <li
                key={index}
                className="grid grid-cols-2 gap-3 border-b border-border pb-3 last:border-0 sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end"
              >
                <Select
                  label={`${String(index + 1)}. birim`}
                  name={`fiyat${String(index)}Birim`}
                  options={options.units}
                  value={str(`fiyat${String(index)}Birim`, row?.unit ?? "portion")}
                />
                <Field
                  label="Etiket (isteğe bağlı)"
                  name={`fiyat${String(index)}Etiket`}
                  maxLength={40}
                  defaultValue={str(`fiyat${String(index)}Etiket`, row?.label ?? "")}
                />
                <Field
                  label="Tutar (₺)"
                  name={`fiyat${String(index)}Tutar`}
                  inputMode="decimal"
                  maxLength={12}
                  defaultValue={str(`fiyat${String(index)}Tutar`, row?.amount ?? "")}
                  error={error(`fiyat${String(index)}Tutar`)}
                />
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="varsayilan"
                    value={index}
                    defaultChecked={defaultChecked}
                    className="size-5 accent-primary"
                  />
                  Menüde
                </label>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Ürün bilgisi">
        {translated("bilesen", "Bileşenler", 600, true)}
        <div>
          <p className="mb-2 text-sm font-medium">Alerjenler</p>
          <Chips
            name="alerjen"
            options={options.allergens}
            checked={listOf("alerjen", initial.allergens)}
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Eser miktarda içerebilir</p>
          <Chips
            name="eser"
            options={options.allergens}
            checked={listOf("eser", initial.mayContain)}
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Beslenme</p>
          <Chips name="diyet" options={options.diets} checked={listOf("diyet", initial.diets)} />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Select
            label="Acılık"
            name="acilik"
            options={options.spice.map((label, level) => [String(level), label])}
            value={str("acilik", String(initial.spice))}
          />
          <Field
            label="Enerji (kcal)"
            name="enerji"
            inputMode="numeric"
            defaultValue={str("enerji", initial.energy)}
            error={error("enerji")}
          />
          <Field
            label="Porsiyon (g)"
            name="porsiyon"
            inputMode="numeric"
            defaultValue={str("porsiyon", initial.portion)}
            error={error("porsiyon")}
          />
          <Field
            label="Hacim (ml)"
            name="hacim"
            inputMode="numeric"
            defaultValue={str("hacim", initial.volume)}
            error={error("hacim")}
          />
        </div>
      </Section>

      <Section title="Bölümler">
        {options.sections.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Önce Menüler sayfasından bir bölüm ekleyin.
          </p>
        ) : (
          <ul className="flex flex-col">
            {options.sections.map((section) => (
              <li key={section.id}>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    name="bolum"
                    value={section.id}
                    defaultChecked={listOf("bolum", initial.sectionIds).includes(section.id)}
                    className="size-5 accent-primary"
                  />
                  {section.label}
                </label>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t border-border bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <div className="grid grid-cols-2 gap-2 md:flex md:flex-row-reverse md:justify-end md:gap-3">
          <SubmitButton pending="Kaydediliyor…" className="w-full md:w-auto">
            {initial.id ? "Ürünü kaydet" : "Ürünü ekle"}
          </SubmitButton>
          <PreviewButton form={form} locales={locales} />
        </div>
      </div>
    </form>
  );
}
