"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { type ReactNode, useActionState, useState } from "react";

import { ItemChecks, type ItemChoice } from "@/components/panel/item-checks";
import { SubmitButton } from "@/components/panel/submit-button";
import { buttonClass, Field, FormAlert, TextArea } from "@/components/panel/ui";

import {
  createStoryAction,
  moveStoryAction,
  removeStoryAction,
  saveStoryAction,
  type StoryFormState,
} from "./actions";

/**
 * SCR-110 (D-27): a story's editor — text per language with a live preview of the Markdown as
 * Keşfet shows it, kind and series stop, cover and gallery from the venue's photos, products.
 */
const StoryPreview = dynamic(() => import("./story-preview"), {
  loading: () => <p className="text-sm text-muted-foreground">Önizleme hazırlanıyor…</p>,
});

const LOCALE_NAMES: Record<string, string> = { tr: "Türkçe", en: "İngilizce", ar: "Arapça" };

export type StoryInitial = {
  id?: string;
  version?: number;
  kind: string;
  status: string;
  collection: string;
  chapterNo: string;
  text: Record<string, string>; // baslik_tr, ozet_en, metin_ar …
  coverId: string | null;
  galleryIds: string[];
  itemIds: string[];
};

type Photo = {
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

function Thumb({ photo }: { photo: Photo }) {
  return (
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
  );
}

const selectClass =
  "min-h-11 w-full rounded-md border border-control-border bg-surface px-3 text-base";

export function StoryForm({
  venueId,
  slug,
  locales,
  kinds,
  statuses,
  initial,
  media,
  products,
}: {
  venueId: string;
  slug: string;
  locales: string[];
  kinds: [string, string][];
  statuses: [string, string][];
  initial: StoryInitial;
  media: Photo[];
  products: ItemChoice[];
}) {
  const editing = Boolean(initial.id);
  const [state, action] = useActionState<StoryFormState, FormData>(
    editing ? saveStoryAction : createStoryAction,
    null,
  );
  const sent = state?.values;
  const error = (name: string) => state?.fieldErrors?.[name];
  const str = (name: string, fallback: string) => {
    const value = sent?.[name];
    return typeof value === "string" ? value : sent ? "" : fallback;
  };
  const listed = (name: string, fallback: string[]) => {
    if (!sent) return fallback;
    const value = sent[name];
    return Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  };
  const [bodies, setBodies] = useState<Record<string, string>>(() =>
    Object.fromEntries(locales.map((l) => [l, initial.text[`metin_${l}`] ?? ""])),
  );
  const [previewing, setPreviewing] = useState<string | null>(null);
  const version = state?.version ?? initial.version;

  const textFields = (locale: string) => (
    <>
      <Field
        label={`Başlık (${LOCALE_NAMES[locale] ?? locale})`}
        name={`baslik_${locale}`}
        lang={locale}
        dir={locale === "ar" ? "rtl" : undefined}
        maxLength={120}
        required={locale === "tr"}
        defaultValue={str(`baslik_${locale}`, initial.text[`baslik_${locale}`] ?? "")}
        error={error(`baslik_${locale}`)}
      />
      <TextArea
        label={`Özet (${LOCALE_NAMES[locale] ?? locale})`}
        name={`ozet_${locale}`}
        lang={locale}
        dir={locale === "ar" ? "rtl" : undefined}
        maxLength={240}
        rows={2}
        hint="Keşfet kartında başlığın altında; isteğe bağlı."
        defaultValue={str(`ozet_${locale}`, initial.text[`ozet_${locale}`] ?? "")}
        error={error(`ozet_${locale}`)}
      />
      <div className="flex flex-col gap-2">
        <div hidden={previewing === locale}>
          <TextArea
            label={`Metin (${LOCALE_NAMES[locale] ?? locale})`}
            name={`metin_${locale}`}
            lang={locale}
            dir={locale === "ar" ? "rtl" : undefined}
            rows={12}
            required={locale === "tr"}
            hint="**kalın**, *eğik*, ## ara başlık, - madde, [bağlantı](https://…). Fotoğraf metne eklenmez; kapak ve galeriden seçin."
            defaultValue={str(`metin_${locale}`, initial.text[`metin_${locale}`] ?? "")}
            onChange={(event) => {
              const value = event.target.value;
              setBodies((current) => ({ ...current, [locale]: value }));
            }}
            error={error(`metin_${locale}`)}
          />
        </div>
        {previewing === locale ? (
          <StoryPreview markdown={bodies[locale] ?? ""} lang={locale} />
        ) : null}
        <button
          type="button"
          aria-pressed={previewing === locale}
          onClick={() => {
            setPreviewing(previewing === locale ? null : locale);
          }}
          className={buttonClass("secondary", "self-start")}
        >
          {previewing === locale ? "Düzenlemeye dön" : "Önizleme"}
          <span className="sr-only"> ({LOCALE_NAMES[locale] ?? locale})</span>
        </button>
      </div>
    </>
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      {initial.id ? <input type="hidden" name="storyId" value={initial.id} /> : null}
      {version !== undefined ? <input type="hidden" name="surum" value={version} /> : null}
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}

      <Section title="Genel">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="alan-tur" className="text-sm font-medium">
              Tür
            </label>
            <select
              id="alan-tur"
              name="tur"
              defaultValue={str("tur", initial.kind)}
              className={selectClass}
            >
              {kinds.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="alan-durum" className="text-sm font-medium">
              Durum
            </label>
            <select
              id="alan-durum"
              name="durum"
              defaultValue={str("durum", initial.status)}
              className={selectClass}
            >
              {statuses.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <details
          open={
            Boolean(str("dizi", initial.collection)) || Boolean(error("dizi") ?? error("durak"))
          }
          className="rounded-md border border-border px-3"
        >
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">
            Dizi ve durak
          </summary>
          <div className="grid gap-4 pb-3 sm:grid-cols-2">
            <Field
              label="Dizi"
              name="dizi"
              maxLength={40}
              hint="Bölümleri ya da rehber durakları aynı dizi adını taşır; tek hikâyede boş."
              defaultValue={str("dizi", initial.collection)}
              error={error("dizi")}
            />
            <Field
              label="Durak numarası"
              name="durak"
              inputMode="numeric"
              hint="Dizideki sırası: 1, 2, 3…"
              defaultValue={str("durak", initial.chapterNo)}
              error={error("durak")}
            />
          </div>
        </details>
      </Section>

      <Section title="Metin" lead="Türkçe zorunlu; diğer diller boşsa ziyaretçi Türkçesini görür.">
        {textFields("tr")}
        {locales
          .filter((locale) => locale !== "tr")
          .map((locale) => (
            <details key={locale} className="rounded-md border border-border px-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">
                {LOCALE_NAMES[locale] ?? locale}
              </summary>
              <div className="flex flex-col gap-3 pb-3">{textFields(locale)}</div>
            </details>
          ))}
      </Section>

      <Section
        title="Kapak"
        lead="Keşfet kartında ve hikâyenin başında. Fotoğrafsız hikâye de eksiksiz görünür."
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-md border border-control-border p-2 text-center text-sm has-checked:border-2 has-checked:border-primary">
            <input
              type="radio"
              name="kapak"
              value=""
              defaultChecked={!str("kapak", initial.coverId ?? "")}
              className="sr-only"
            />
            Kapaksız
          </label>
          {media.map((photo) => (
            <label
              key={photo.id}
              className="relative aspect-square cursor-pointer overflow-hidden rounded-md border border-control-border has-checked:border-4 has-checked:border-primary"
            >
              <input
                type="radio"
                name="kapak"
                value={photo.id}
                defaultChecked={str("kapak", initial.coverId ?? "") === photo.id}
                className="sr-only"
              />
              <Thumb photo={photo} />
            </label>
          ))}
        </div>
      </Section>

      <Section title="Galeri" lead="Hikâyenin içinde, bu sırayla; en çok 12 fotoğraf.">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {media.map((photo) => (
            <label
              key={photo.id}
              className="relative aspect-square cursor-pointer overflow-hidden rounded-md border border-control-border has-checked:border-4 has-checked:border-primary"
            >
              <input
                type="checkbox"
                name="galeri"
                value={photo.id}
                defaultChecked={listed("galeri", initial.galleryIds).includes(photo.id)}
                className="sr-only"
              />
              <Thumb photo={photo} />
            </label>
          ))}
        </div>
        {error("galeri") ? <p className="text-sm text-danger">{error("galeri")?.[0]}</p> : null}
      </Section>

      <Section
        title="Ürünler"
        lead="Hikâyenin anlattığı ürünler; ürün panelinden hikâyeye bağlantı verilir."
      >
        <ItemChecks name="urun" items={products} checked={listed("urun", initial.itemIds)} />
        {error("urun") ? <p className="text-sm text-danger">{error("urun")?.[0]}</p> : null}
      </Section>

      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 border-t border-border bg-surface px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <SubmitButton pending="Kaydediliyor…" className="w-full md:w-auto">
          {editing ? "Hikâyeyi kaydet" : "Hikâyeyi ekle"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function MoveStory({
  venueId,
  storyId,
  label,
}: {
  venueId: string;
  storyId: string;
  label: string;
}) {
  const [state, action] = useActionState<StoryFormState, FormData>(moveStoryAction, null);
  return (
    <form action={action} className="flex shrink-0 gap-1">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="storyId" value={storyId} />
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

export function RemoveStory({
  venueId,
  slug,
  storyId,
  name,
}: {
  venueId: string;
  slug: string;
  storyId: string;
  name: string;
}) {
  const [state, action] = useActionState<StoryFormState, FormData>(removeStoryAction, null);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`"${name}" hikâyesi silinsin mi? Ürünler ve fotoğraflar silinmez.`)) {
          event.preventDefault();
        }
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <input type="hidden" name="storyId" value={storyId} />
      <SubmitButton pending="Siliniyor…" variant="danger" className="self-start">
        Hikâyeyi sil
      </SubmitButton>
      <FormAlert message={state?.message} />
    </form>
  );
}
