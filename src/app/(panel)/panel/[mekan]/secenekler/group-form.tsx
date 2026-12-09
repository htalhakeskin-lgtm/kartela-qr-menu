"use client";

import { type ReactNode, useActionState } from "react";

import { ItemChecks, type ItemChoice } from "@/components/panel/item-checks";
import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert } from "@/components/panel/ui";

import {
  createGroupAction,
  type GroupFormState,
  removeGroupAction,
  saveGroupAction,
} from "./actions";

/**
 * SCR-107 (D-26): one form for a group — its name and limits, its options, the products it is
 * on, and the venue-wide rules about its options. A failed save keeps what was typed.
 */
const LOCALE_NAMES: Record<string, string> = { tr: "Türkçe", en: "İngilizce", ar: "Arapça" };

export type GroupInitial = {
  id?: string;
  name: Record<string, string>;
  min: number;
  max: number;
  options: {
    id: string;
    name: string;
    delta: string;
    allergens: string[];
    diets: string[];
    isDefault: boolean;
    available: boolean;
  }[];
  itemIds: string[];
  rules: { when: string; effect: string; target: string; message: string }[];
};

export type RuleTarget = { id: string; groupId: string; groupName: string; name: string };

function Section({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-lg border border-border bg-surface p-4 md:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden="true" className="text-base font-semibold">
        {title}
      </h2>
      {lead ? <p className="mt-1 text-sm text-muted-foreground">{lead}</p> : null}
      <div className="mt-4 flex flex-col gap-3">{children}</div>
    </fieldset>
  );
}

const selectClass =
  "min-h-11 w-full rounded-md border border-control-border bg-surface px-3 text-base";

export function GroupForm({
  venueId,
  slug,
  locales,
  initial,
  products,
  targets,
  allergens,
  diets,
  optionRows,
  ruleRows,
}: {
  venueId: string;
  slug: string;
  locales: string[];
  initial: GroupInitial;
  products: ItemChoice[];
  targets: RuleTarget[];
  allergens: [string, string][];
  diets: [string, string][];
  optionRows: number;
  ruleRows: number;
}) {
  const editing = Boolean(initial.id);
  const [state, action] = useActionState<GroupFormState, FormData>(
    editing ? saveGroupAction : createGroupAction,
    null,
  );
  const sent = state?.values;
  const error = (name: string) => state?.fieldErrors?.[name];
  const str = (name: string, fallback: string) => {
    const value = sent?.[name];
    return typeof value === "string" ? value : sent ? "" : fallback;
  };
  const checked = (name: string, fallback: boolean) => (sent ? sent[name] === "on" : fallback);
  const listed = (name: string, fallback: string[]) => {
    if (!sent) return fallback;
    const value = sent[name];
    return Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  };
  const savedOptions = initial.options.filter((option) => option.id);
  const groups = [...new Map(targets.map((t) => [t.groupId, t.groupName])).entries()];

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      {initial.id ? <input type="hidden" name="groupId" value={initial.id} /> : null}
      <input type="hidden" name="secenekSatir" value={optionRows} />
      <input type="hidden" name="kuralSatir" value={editing ? ruleRows : 0} />
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}

      <Section title="Grup" lead="En az 1 olan grup zorunludur: ziyaretçi seçmeden ekleyemez.">
        <div className="grid gap-4 sm:grid-cols-2">
          {locales.map((locale) => (
            <Field
              key={locale}
              label={`Grup adı (${LOCALE_NAMES[locale] ?? locale})`}
              name={`ad_${locale}`}
              lang={locale}
              dir={locale === "ar" ? "rtl" : undefined}
              maxLength={60}
              required={locale === "tr"}
              defaultValue={str(`ad_${locale}`, initial.name[locale] ?? "")}
              error={error(`ad_${locale}`)}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
          <Field
            label="En az"
            name="enAz"
            inputMode="numeric"
            required
            defaultValue={str("enAz", String(initial.min))}
            error={error("enAz")}
          />
          <Field
            label="En çok"
            name="enCok"
            inputMode="numeric"
            required
            defaultValue={str("enCok", String(initial.max))}
            error={error("enCok")}
          />
        </div>
      </Section>

      <Section
        title="Seçenekler"
        lead="Fiyat farkı eksi olabilir (sütsüz −10). Bir seçeneği silmek için adını boşaltın."
      >
        <ol className="flex flex-col divide-y divide-border">
          {Array.from({ length: optionRows }, (_, row) => {
            const option = initial.options[row];
            const p = `secenek${String(row)}`;
            return (
              <li key={row} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0">
                {option?.id ? <input type="hidden" name={`${p}Id`} value={option.id} /> : null}
                <div className="grid grid-cols-[1fr_7rem] gap-3 sm:grid-cols-[1fr_8rem_auto_auto] sm:items-end">
                  <Field
                    label={`${String(row + 1)}. seçenek`}
                    name={`${p}Ad`}
                    maxLength={60}
                    defaultValue={str(`${p}Ad`, option?.name ?? "")}
                    error={error(`${p}Ad`)}
                  />
                  <Field
                    label="Fark (₺)"
                    name={`${p}Fark`}
                    inputMode="decimal"
                    defaultValue={str(`${p}Fark`, option?.delta ?? "")}
                    error={error(`${p}Fark`)}
                  />
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name={`${p}Varsayilan`}
                      defaultChecked={checked(`${p}Varsayilan`, option?.isDefault ?? false)}
                      className="size-5 accent-primary"
                    />
                    Varsayılan
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name={`${p}Tukendi`}
                      defaultChecked={checked(`${p}Tukendi`, option ? !option.available : false)}
                      className="size-5 accent-primary"
                    />
                    Tükendi
                  </label>
                </div>
                <details className="text-sm">
                  <summary className="flex min-h-11 cursor-pointer items-center text-muted-foreground">
                    Alerjen ve beslenme
                    {option && option.allergens.length + option.diets.length > 0
                      ? ` (${String(option.allergens.length + option.diets.length)})`
                      : ""}
                  </summary>
                  <div className="flex flex-col gap-3 pt-2">
                    <p className="font-medium">Eklediği alerjenler</p>
                    <div className="flex flex-wrap gap-2">
                      {allergens.map(([key, label]) => (
                        <label key={key} className="flex min-h-11 items-center gap-2 pr-2">
                          <input
                            type="checkbox"
                            name={`${p}Alerjen`}
                            value={key}
                            defaultChecked={listed(`${p}Alerjen`, option?.allergens ?? []).includes(
                              key,
                            )}
                            className="size-5 accent-primary"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                    <p className="font-medium">Ürünün kaybettiği beslenme etiketleri</p>
                    <div className="flex flex-wrap gap-2">
                      {diets.map(([key, label]) => (
                        <label key={key} className="flex min-h-11 items-center gap-2 pr-2">
                          <input
                            type="checkbox"
                            name={`${p}Diyet`}
                            value={key}
                            defaultChecked={listed(`${p}Diyet`, option?.diets ?? []).includes(key)}
                            className="size-5 accent-primary"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title="Ürünler" lead="Grubun gösterileceği ürünler.">
        <ItemChecks name="urun" items={products} checked={listed("urun", initial.itemIds)} />
      </Section>

      {editing ? (
        <Section
          title="Kurallar"
          lead="Bir seçenek seçilince başka bir seçenek seçilemez ya da gerekir. Yeni seçeneklerin kuralı kayıttan sonra eklenir."
        >
          {savedOptions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Kural için önce seçenek ekleyip kaydedin.
            </p>
          ) : (
            <ol className="flex flex-col divide-y divide-border">
              {Array.from({ length: ruleRows }, (_, row) => {
                const rule = initial.rules[row];
                const p = `kural${String(row)}`;
                return (
                  <li
                    key={row}
                    className="grid gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_1fr_1fr] lg:items-end"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`alan-${p}Ne`} className="text-sm font-medium">
                        {`${String(row + 1)}. kural: seçilen`}
                      </label>
                      <select
                        id={`alan-${p}Ne`}
                        name={`${p}Ne`}
                        defaultValue={str(`${p}Ne`, rule?.when ?? "")}
                        aria-invalid={error(`${p}Ne`) ? true : undefined}
                        className={selectClass}
                      >
                        <option value="">—</option>
                        {savedOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                      {error(`${p}Ne`) ? (
                        <p className="text-sm text-danger">{error(`${p}Ne`)?.[0]}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`alan-${p}Etki`} className="text-sm font-medium">
                        Etki
                      </label>
                      <select
                        id={`alan-${p}Etki`}
                        name={`${p}Etki`}
                        defaultValue={str(`${p}Etki`, rule?.effect ?? "excludes")}
                        className={selectClass}
                      >
                        <option value="excludes">şu seçilemez</option>
                        <option value="requires">şu da gerekir</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`alan-${p}Hedef`} className="text-sm font-medium">
                        Hedef
                      </label>
                      <select
                        id={`alan-${p}Hedef`}
                        name={`${p}Hedef`}
                        defaultValue={str(`${p}Hedef`, rule?.target ?? "")}
                        aria-invalid={error(`${p}Hedef`) ? true : undefined}
                        className={selectClass}
                      >
                        <option value="">—</option>
                        {groups.map(([groupId, groupName]) => (
                          <optgroup key={groupId} label={groupName}>
                            <option value={`g:${groupId}`}>{`${groupName}: herhangi biri`}</option>
                            {targets
                              .filter((target) => target.groupId === groupId)
                              .map((target) => (
                                <option key={target.id} value={`o:${target.id}`}>
                                  {target.name}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                      {error(`${p}Hedef`) ? (
                        <p className="text-sm text-danger">{error(`${p}Hedef`)?.[0]}</p>
                      ) : null}
                    </div>
                    <Field
                      label="Ziyaretçiye not"
                      name={`${p}Mesaj`}
                      maxLength={120}
                      defaultValue={str(`${p}Mesaj`, rule?.message ?? "")}
                      error={error(`${p}Mesaj`)}
                    />
                  </li>
                );
              })}
            </ol>
          )}
        </Section>
      ) : null}

      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t border-border bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <SubmitButton pending="Kaydediliyor…" className="w-full md:w-auto">
          {editing ? "Grubu kaydet" : "Grubu ekle"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function RemoveGroup({
  venueId,
  slug,
  groupId,
  name,
}: {
  venueId: string;
  slug: string;
  groupId: string;
  name: string;
}) {
  const [state, action] = useActionState<GroupFormState, FormData>(removeGroupAction, null);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`"${name}" grubu ve kuralları silinsin mi? Ürünler silinmez.`)) {
          event.preventDefault();
        }
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <input type="hidden" name="groupId" value={groupId} />
      <SubmitButton pending="Siliniyor…" variant="danger" className="self-start">
        Grubu sil
      </SubmitButton>
      <FormAlert message={state?.message} />
    </form>
  );
}
