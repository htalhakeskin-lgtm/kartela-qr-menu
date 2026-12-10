"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert } from "@/components/panel/ui";

import {
  type MediaFormState,
  removeMediaAction,
  saveMediaAction,
  uploadMediaAction,
} from "./actions";

/**
 * SCR-111 (D-28): upload, alt text and focal point. The server checks every upload (BR-MDY-001);
 * the browser only spares the network: over 10 MB is refused at once, and a file over the
 * platform's request limit is scaled to 2560 px before it is sent (plan K-51).
 */
const MAX_BYTES = 10 * 1024 * 1024;
const SEND_LIMIT = 4 * 1024 * 1024 - 64 * 1024;
const MAX_EDGE = 2560;
const LOCALE_NAMES: Record<string, string> = { tr: "Türkçe", en: "İngilizce", ar: "Arapça" };

async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", 0.9);
  });
  if (!blob) return file;
  return new File([blob], "fotograf.webp", { type: "image/webp" });
}

export function UploadForm({ venueId, slug }: { venueId: string; slug: string }) {
  const [state, action] = useActionState<MediaFormState, FormData>(uploadMediaAction, null);
  const [local, setLocal] = useState<string | null>(null);
  const [preparing, startPreparing] = useTransition();
  return (
    <form
      action={action}
      onSubmit={(event) => {
        const form = event.currentTarget;
        const data = new FormData(form);
        const file = data.get("dosya");
        setLocal(null);
        if (!(file instanceof File) || file.size <= SEND_LIMIT) return; // the form posts as it is
        event.preventDefault();
        if (file.size > MAX_BYTES) {
          setLocal("Dosya 10 MB'tan büyük.");
          return;
        }
        startPreparing(async () => {
          try {
            data.set("dosya", await shrink(file));
            action(data);
          } catch {
            setLocal("Fotoğraf hazırlanamadı; başka bir dosya deneyin.");
          }
        });
      }}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <FormAlert message={local ?? state?.message} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="alan-dosya" className="text-sm font-medium">
          Fotoğraf
        </label>
        <input
          id="alan-dosya"
          type="file"
          name="dosya"
          required
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-describedby="alan-dosya-ipucu"
          aria-invalid={state?.fieldErrors?.dosya ? true : undefined}
          className="min-h-11 rounded-md border border-control-border bg-surface px-3 py-2 text-base file:mr-3 file:rounded file:border-0 file:bg-surface-muted file:px-3 file:py-1.5"
        />
        <p id="alan-dosya-ipucu" className="text-sm text-muted-foreground">
          JPEG, PNG, WebP ya da AVIF; en çok 10 MB. Kısa kenarı en az 320 piksel. Konum ve kamera
          bilgisi silinir.
        </p>
        {state?.fieldErrors?.dosya ? (
          <p className="text-sm text-danger">{state.fieldErrors.dosya[0]}</p>
        ) : null}
      </div>
      <Field
        label="Alt metin (Türkçe)"
        name="alt_tr"
        required
        maxLength={160}
        hint="Fotoğrafta ne var? Ekran okuyucu bunu okur: “Beyaz fincanda köpüklü cortado”."
        defaultValue={state?.values?.alt_tr}
        error={state?.fieldErrors?.alt_tr}
      />
      <SubmitButton pending="Yükleniyor…" className="self-start">
        {preparing ? "Hazırlanıyor…" : "Yükle"}
      </SubmitButton>
    </form>
  );
}

export function MediaForm({
  venueId,
  locales,
  media,
}: {
  venueId: string;
  locales: string[];
  media: {
    id: string;
    url: string;
    width: number;
    height: number;
    alt: Record<string, string>;
    focalX: number;
    focalY: number;
  };
}) {
  const [state, action] = useActionState<MediaFormState, FormData>(saveMediaAction, null);
  const [focal, setFocal] = useState({ x: media.focalX, y: media.focalY });
  const value = (name: string, fallback: string) => state?.values?.[name] ?? fallback;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mediaId" value={media.id} />
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="rounded-md bg-surface-muted px-3 py-2.5 text-sm">
          {state.done}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium" id="odak-baslik">
          Odak noktası
        </p>
        <p className="text-sm text-muted-foreground">
          Fotoğrafa dokunun: kırpılan karelerde bu nokta görünür kalır.
        </p>
        <button
          type="button"
          aria-describedby="odak-baslik"
          aria-label="Odak noktasını seç"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            setFocal({
              x: Math.round(((event.clientX - box.left) / box.width) * 100),
              y: Math.round(((event.clientY - box.top) / box.height) * 100),
            });
          }}
          className="relative inline-block max-w-full cursor-crosshair self-start overflow-hidden rounded-md border border-border"
        >
          <Image
            src={media.url}
            alt={media.alt.tr ?? ""}
            width={media.width}
            height={media.height}
            sizes="(min-width: 768px) 576px, 100vw"
            className="block h-auto max-h-[60vh] w-auto max-w-full sm:max-w-xl"
          />
          <span
            aria-hidden="true"
            className="absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary shadow"
            style={{ left: `${String(focal.x)}%`, top: `${String(focal.y)}%` }}
          />
        </button>
        <div className="grid max-w-xs grid-cols-2 gap-3">
          <Field
            label="Yatay (%)"
            name="odakX"
            inputMode="numeric"
            value={String(focal.x)}
            onChange={(event) => {
              const n = Number.parseInt(event.target.value, 10);
              setFocal((f) => ({ ...f, x: Number.isNaN(n) ? 0 : Math.min(100, Math.max(0, n)) }));
            }}
            error={state?.fieldErrors?.odakX}
          />
          <Field
            label="Dikey (%)"
            name="odakY"
            inputMode="numeric"
            value={String(focal.y)}
            onChange={(event) => {
              const n = Number.parseInt(event.target.value, 10);
              setFocal((f) => ({ ...f, y: Number.isNaN(n) ? 0 : Math.min(100, Math.max(0, n)) }));
            }}
            error={state?.fieldErrors?.odakY}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {locales.map((locale) => (
          <Field
            key={locale}
            label={`Alt metin (${LOCALE_NAMES[locale] ?? locale})`}
            name={`alt_${locale}`}
            lang={locale}
            dir={locale === "ar" ? "rtl" : undefined}
            maxLength={160}
            required={locale === "tr"}
            defaultValue={value(`alt_${locale}`, media.alt[locale] ?? "")}
            error={state?.fieldErrors?.[`alt_${locale}`]}
          />
        ))}
      </div>
      <SubmitButton pending="Kaydediliyor…" className="self-start">
        Fotoğrafı kaydet
      </SubmitButton>
    </form>
  );
}

export function RemoveMedia({
  venueId,
  slug,
  mediaId,
  usage,
}: {
  venueId: string;
  slug: string;
  mediaId: string;
  usage: number;
}) {
  const [state, action] = useActionState<MediaFormState, FormData>(removeMediaAction, null);
  if (usage > 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {`Bu fotoğraf ${String(usage)} yerde kullanılıyor; silmek için önce ürün ya da hikâyeden kaldırın.`}
      </p>
    );
  }
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Fotoğraf silinsin mi? Bu geri alınamaz.")) event.preventDefault();
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <input type="hidden" name="mediaId" value={mediaId} />
      <SubmitButton pending="Siliniyor…" variant="danger" className="self-start">
        Fotoğrafı sil
      </SubmitButton>
      <FormAlert message={state?.message} />
    </form>
  );
}
