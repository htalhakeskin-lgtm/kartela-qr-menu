"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { FormAlert } from "@/components/panel/ui";
import { formatMoney } from "@/lib/format";

import { type BulkFormState, bulkPricesAction } from "./actions";

/**
 * SCR-113 (D-30): the bulk price wizard. Sections and a rule → "Önizle" shows every line old →
 * new; "Uygula" appears only while the inputs are the ones previewed (BR-FYT-003). The server
 * recomputes the same preview inside the update's transaction.
 */
export type SectionOption = {
  id: string;
  name: string;
  menu: string;
  child: boolean;
  lineCount: number;
};

const INPUT =
  "min-h-11 w-full rounded-md border border-control-border bg-surface px-3 text-base text-foreground aria-invalid:border-danger";

export function BulkForm({
  venueId,
  base,
  sections,
  roundings,
  defaultRounding,
}: {
  venueId: string;
  base: string;
  sections: SectionOption[];
  roundings: [string, string][];
  defaultRounding: string;
}) {
  const [state, action] = useActionState<BulkFormState, FormData>(bulkPricesAction, null);
  // The state the inputs were last edited under: a preview made before an edit is stale.
  const [editedUnder, setEditedUnder] = useState<BulkFormState>(null);
  const values = state?.values ?? {};
  const chosen = new Set(Array.isArray(values.bolum) ? values.bolum : []);
  const mode = values.tur === "tutar" ? "tutar" : "yuzde";
  const preview = state?.preview && editedUnder !== state ? state.preview : null;
  const changing = preview?.filter((line) => line.newMinor !== line.amountMinor) ?? [];
  const menus = [...new Set(sections.map((section) => section.menu))];
  const error = (name: string) => state?.fieldErrors?.[name]?.[0];

  return (
    <form
      action={action}
      onChange={() => {
        setEditedUnder(state);
      }}
      className="flex flex-col gap-6"
      noValidate
    >
      <input type="hidden" name="venueId" value={venueId} />
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-4 py-3 text-sm">
          {`${String(state.done.applied)} fiyat güncellendi; menü yenilendi. `}
          <Link
            href={`${base}/${state.done.batchId}` as never}
            className="font-medium underline underline-offset-4"
          >
            Geçmişte gör
          </Link>
        </p>
      ) : null}

      <fieldset aria-describedby={error("bolum") ? "alan-bolum-hata" : undefined}>
        <legend className="text-sm font-medium">Bölümler</legend>
        <div className="mt-2 flex flex-col gap-4">
          {menus.map((menu) => (
            <div key={menu}>
              <p className="text-sm text-muted-foreground">{menu}</p>
              <ul className="mt-1 grid gap-1 sm:grid-cols-2">
                {sections
                  .filter((section) => section.menu === menu)
                  .map((section) => (
                    <li key={section.id} className={section.child ? "ps-6" : ""}>
                      <label className="flex min-h-11 items-center gap-3 rounded-md px-2 hover:bg-surface-muted">
                        <input
                          type="checkbox"
                          name="bolum"
                          value={section.id}
                          defaultChecked={chosen.has(section.id)}
                          className="size-5 accent-primary"
                        />
                        <span className="min-w-0 flex-1 break-words">{section.name}</span>
                        <span className="text-sm text-muted-foreground tabular-nums">
                          {section.lineCount}
                        </span>
                      </label>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        {error("bolum") ? (
          <p id="alan-bolum-hata" className="mt-2 text-sm text-danger">
            {error("bolum")}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 md:grid-cols-3">
        <fieldset>
          <legend className="text-sm font-medium">Değişim</legend>
          <div className="mt-1.5 flex gap-2">
            {(
              [
                ["yuzde", "Yüzde"],
                ["tutar", "Tutar"],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-control-border bg-surface px-3 has-checked:border-foreground has-checked:font-medium"
              >
                <input
                  type="radio"
                  name="tur"
                  value={value}
                  defaultChecked={mode === value}
                  className="size-4 accent-primary"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="alan-deger" className="text-sm font-medium">
            Değer
          </label>
          <input
            id="alan-deger"
            name="deger"
            inputMode="decimal"
            autoComplete="off"
            placeholder="8 ya da -5"
            defaultValue={typeof values.deger === "string" ? values.deger : ""}
            aria-invalid={error("deger") ? true : undefined}
            aria-describedby={error("deger") ? "alan-deger-hata" : "alan-deger-ipucu"}
            className={INPUT}
          />
          {error("deger") ? (
            <p id="alan-deger-hata" className="text-sm text-danger">
              {error("deger")}
            </p>
          ) : (
            <p id="alan-deger-ipucu" className="text-sm text-muted-foreground">
              Yüzde için 8 ya da -7,5; tutar için 10 ya da -5,50.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="alan-yuvarlama" className="text-sm font-medium">
            Yuvarlama
          </label>
          <select
            id="alan-yuvarlama"
            name="yuvarlama"
            defaultValue={typeof values.yuvarlama === "string" ? values.yuvarlama : defaultRounding}
            className={INPUT}
          >
            {roundings.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <SubmitButton
          name="adim"
          value="onizle"
          pending="Hesaplanıyor…"
          variant={preview ? "secondary" : "primary"}
          className="w-full md:w-auto"
        >
          Önizle
        </SubmitButton>
      </div>

      {preview ? (
        <section aria-labelledby="onizleme" className="flex flex-col gap-3">
          <h2 id="onizleme" className="text-base font-semibold">
            Önizleme
          </h2>
          <p className="text-sm text-muted-foreground">
            {changing.length === 0
              ? "Bu kural hiçbir fiyatı değiştirmiyor."
              : `${String(changing.length)} fiyat değişecek${
                  preview.length > changing.length
                    ? `; ${String(preview.length - changing.length)} fiyat aynı kalıyor`
                    : ""
                }.`}
          </p>
          {changing.length > 0 ? (
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {changing.map((line) => (
                <li
                  key={line.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3"
                >
                  <span className="min-w-0 break-words">{line.title}</span>
                  <span className="text-sm tabular-nums">
                    <span className="text-muted-foreground">{formatMoney(line.amountMinor)}</span>
                    {" → "}
                    <span className="font-medium">{formatMoney(line.newMinor)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {changing.length > 0 ? (
            <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t border-border bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
              <SubmitButton
                name="adim"
                value="uygula"
                pending="Uygulanıyor…"
                className="w-full md:w-auto"
              >
                {`${String(changing.length)} fiyatı güncelle`}
              </SubmitButton>
            </div>
          ) : null}
        </section>
      ) : null}
    </form>
  );
}
