"use client";

import Image from "next/image";
import { type ReactNode, useActionState, useState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert } from "@/components/panel/ui";

import { type ItemFormState, saveExtrasAction } from "./actions";

/**
 * SCR-106 second half (D-25): the photo (from the venue's media; uploads come with D-28), "Yanına"
 * pairings and suggestions, a set's components, a tasting menu's courses. One save for all.
 */
type Choice = { id: string; name: string };
type Media = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  focalX: number;
  focalY: number;
};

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

function ItemChecks({
  name,
  items,
  checked,
}: {
  name: string;
  items: Choice[];
  checked: string[];
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  return (
    <>
      <label className="sr-only" htmlFor={`ara-${name}`}>
        Ürün ara
      </label>
      <input
        id={`ara-${name}`}
        type="search"
        placeholder="Ürün ara"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
      />
      <ul className="max-h-64 overflow-y-auto rounded-md border border-border">
        {items.map((item) => (
          <li
            key={item.id}
            hidden={Boolean(needle) && !item.name.toLocaleLowerCase("tr-TR").includes(needle)}
          >
            <label className="flex min-h-11 items-center gap-3 px-3 text-sm">
              <input
                type="checkbox"
                name={name}
                value={item.id}
                defaultChecked={checked.includes(item.id)}
                className="size-5 accent-primary"
              />
              {item.name}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

function ItemSelect({
  label,
  name,
  items,
  value,
}: {
  label: string;
  name: string;
  items: Choice[];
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
        <option value="">—</option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ExtrasForm({
  venueId,
  itemId,
  kind,
  media,
  items,
  initial,
  componentRows,
  courseRows,
}: {
  venueId: string;
  itemId: string;
  kind: string;
  media: Media[];
  items: Choice[];
  initial: {
    imageId: string | null;
    pairings: string[];
    suggestions: string[];
    components: { itemId: string; qty: number }[];
    courses: { title: string; itemId: string | null; description: string }[];
  };
  componentRows: number;
  courseRows: number;
}) {
  const [state, action] = useActionState<ItemFormState, FormData>(saveExtrasAction, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="itemId" value={itemId} />
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}

      <Section title="Görsel" lead="Fotoğrafsız ürün de menüde eksiksiz görünür.">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-md border border-control-border p-2 text-center text-sm has-checked:border-2 has-checked:border-primary">
            <input
              type="radio"
              name="gorsel"
              value=""
              defaultChecked={!initial.imageId}
              className="sr-only"
            />
            Fotoğrafsız
          </label>
          {media.map((photo) => (
            <label
              key={photo.id}
              className="relative aspect-square cursor-pointer overflow-hidden rounded-md border border-control-border has-checked:border-4 has-checked:border-primary"
            >
              <input
                type="radio"
                name="gorsel"
                value={photo.id}
                defaultChecked={initial.imageId === photo.id}
                className="sr-only"
              />
              <Image
                src={photo.url}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="120px"
                quality={60}
                className="size-full object-cover"
                style={{ objectPosition: `${String(photo.focalX)}% ${String(photo.focalY)}%` }}
              />
            </label>
          ))}
        </div>
      </Section>

      <Section title="Yanına" lead="Ürün panelinde birlikte önerilen ürünler (en çok 6).">
        <ItemChecks name="yanina" items={items} checked={initial.pairings} />
        {state?.fieldErrors?.yanina ? (
          <p className="text-sm text-danger">{state.fieldErrors.yanina[0]}</p>
        ) : null}
      </Section>

      <Section title="Öneriler" lead="Bunu beğenenlere gösterilen benzer ürünler (en çok 6).">
        <ItemChecks name="oneri" items={items} checked={initial.suggestions} />
      </Section>

      {kind === "set" ? (
        <Section title="Set bileşenleri">
          {Array.from({ length: componentRows }, (_, row) => {
            const entry = initial.components[row];
            return (
              <div key={row} className="grid grid-cols-[1fr_6rem] gap-3">
                <ItemSelect
                  label={`${String(row + 1)}. bileşen`}
                  name={`bilesen${String(row)}`}
                  items={items}
                  value={entry?.itemId ?? ""}
                />
                <Field
                  label="Adet"
                  name={`adet${String(row)}`}
                  inputMode="numeric"
                  defaultValue={entry ? String(entry.qty) : "1"}
                  error={state?.fieldErrors?.[`adet${String(row)}`]}
                />
              </div>
            );
          })}
        </Section>
      ) : null}

      {kind === "tasting" ? (
        <Section title="Tadım durakları" lead="Sırayla; bir ürüne bağlamak isteğe bağlı.">
          {Array.from({ length: courseRows }, (_, row) => {
            const course = initial.courses[row];
            return (
              <div
                key={row}
                className="grid gap-3 border-b border-border pb-3 last:border-0 sm:grid-cols-3"
              >
                <Field
                  label={`${String(row + 1)}. durak`}
                  name={`durak${String(row)}Baslik`}
                  maxLength={80}
                  defaultValue={course?.title ?? ""}
                  error={state?.fieldErrors?.[`durak${String(row)}Baslik`]}
                />
                <ItemSelect
                  label="Ürün"
                  name={`durak${String(row)}Urun`}
                  items={items}
                  value={course?.itemId ?? ""}
                />
                <Field
                  label="Not"
                  name={`durak${String(row)}Aciklama`}
                  maxLength={240}
                  defaultValue={course?.description ?? ""}
                />
              </div>
            );
          })}
        </Section>
      ) : null}

      <SubmitButton pending="Kaydediliyor…" variant="secondary" className="self-start">
        Görsel ve ilişkileri kaydet
      </SubmitButton>
    </form>
  );
}
