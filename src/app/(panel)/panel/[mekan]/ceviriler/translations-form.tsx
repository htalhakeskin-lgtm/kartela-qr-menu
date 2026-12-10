"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { FormAlert } from "@/components/panel/ui";

import { saveTranslationsAction } from "./actions";

/**
 * SCR-112 (D-29): one language of many fields. Each row shows the Turkish text beside an input
 * written in the target language's direction (Arabic right to left: the row is its own RTL
 * preview). An empty input removes the translation; the page then falls back to Turkish.
 */
export type TranslationRow = {
  name: string;
  heading: string;
  context: string | null;
  fieldLabel: string;
  source: string;
  value: string;
  max: number;
  multiline: boolean;
  long: boolean;
};

const INPUT =
  "w-full rounded-md border border-control-border bg-surface px-3 text-base text-foreground aria-invalid:border-danger";

export function TranslationsForm({
  venueId,
  locale,
  localeName,
  rtl,
  rows,
  empty,
}: {
  venueId: string;
  locale: string;
  localeName: string;
  rtl: boolean;
  rows: TranslationRow[];
  /** Shown in place of the list; the form stays so a save's message outlives its last row. */
  empty: string;
}) {
  const [state, action] = useActionState(saveTranslationsAction, null);
  const dir = rtl ? "rtl" : "ltr";

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="dil" value={locale} />
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-4 py-3 text-sm">
          {state.done}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface p-6 text-center text-muted-foreground">
          {empty}
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {rows.map((row) => {
            const id = `alan-${row.name}`;
            const error = state?.fieldErrors?.[row.name];
            const value = state?.values?.[row.name] ?? row.value;
            const props = {
              id,
              name: row.name,
              lang: locale,
              dir,
              maxLength: row.max,
              defaultValue: value,
              "aria-invalid": error?.length ? true : undefined,
              "aria-describedby": error?.length ? `${id}-hata` : `${id}-kaynak`,
            } as const;
            return (
              <li
                key={`${row.name}:${row.value}`}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="text-sm font-medium break-words">{row.heading}</p>
                  {row.context ? (
                    <p className="text-xs text-muted-foreground">{row.context}</p>
                  ) : null}
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <p className="text-sm text-muted-foreground">{row.fieldLabel} · Türkçe</p>
                    <p
                      id={`${id}-kaynak`}
                      lang="tr"
                      className={`rounded-md bg-surface-muted px-3 py-2.5 text-[0.9375rem] break-words whitespace-pre-line ${row.long ? "max-h-48 overflow-y-auto" : ""}`}
                    >
                      {row.source}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={id} className="text-sm font-medium">
                      {row.fieldLabel} · {localeName}
                    </label>
                    {row.multiline ? (
                      <textarea
                        {...props}
                        rows={row.long ? 10 : 3}
                        className={`${INPUT} min-h-24 py-2.5`}
                      />
                    ) : (
                      <input {...props} className={`${INPUT} min-h-11`} />
                    )}
                    {error?.length ? (
                      <p id={`${id}-hata`} className="text-sm text-danger">
                        {error[0]}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {rows.length === 0 ? null : (
        <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t border-border bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <SubmitButton pending="Kaydediliyor…" className="w-full md:w-auto">
            {`${localeName} çevirileri kaydet`}
          </SubmitButton>
        </div>
      )}
    </form>
  );
}
