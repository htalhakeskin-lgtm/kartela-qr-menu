"use client";

import Link from "next/link";
import { useActionState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { FormAlert } from "@/components/panel/ui";
import { formatNumber } from "@/lib/format";

import {
  applyImportAction,
  cancelImportAction,
  type ImportFormState,
  uploadImportAction,
} from "./actions";

/** SCR-115 step 1: the spreadsheet; the server reads it and opens its preview. */
export function UploadForm({
  venueId,
  slug,
  maxRows,
}: {
  venueId: string;
  slug: string;
  maxRows: number;
}) {
  const [state, action] = useActionState<ImportFormState, FormData>(uploadImportAction, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="mekan" value={slug} />
      <FormAlert message={state?.message} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="alan-dosya" className="text-sm font-medium">
          Dosya
        </label>
        <input
          id="alan-dosya"
          type="file"
          name="dosya"
          required
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          aria-describedby="alan-dosya-ipucu"
          aria-invalid={state?.fieldErrors?.dosya ? true : undefined}
          className="min-h-11 w-full min-w-0 rounded-md border border-control-border bg-surface px-3 py-2 text-base file:mr-3 file:rounded file:border-0 file:bg-surface-muted file:px-3 file:py-1.5"
        />
        <p id="alan-dosya-ipucu" className="text-sm text-muted-foreground">
          CSV ya da XLSX; ilk satır sütun adları, en çok {formatNumber(maxRows)} ürün. Yüklemek
          hiçbir şeyi değiştirmez: önce önizleme açılır.
        </p>
        {state?.fieldErrors?.dosya ? (
          <p className="text-sm text-danger">{state.fieldErrors.dosya[0]}</p>
        ) : null}
      </div>
      <SubmitButton pending="Okunuyor…" className="w-full sm:w-auto sm:self-start">
        Yükle ve önizle
      </SubmitButton>
    </form>
  );
}

/**
 * SCR-115 step 2 (BR-AKT-001): all or nothing by default; with faulty rows the manager may apply
 * only the valid ones. Stays mounted after applying so its result survives the page refresh.
 */
export function ApplyForm({
  venueId,
  slug,
  jobId,
  invalid,
  validCount,
  pending,
}: {
  venueId: string;
  slug: string;
  jobId: string;
  invalid: number;
  validCount: number;
  pending: boolean;
}) {
  const [state, action] = useActionState<ImportFormState, FormData>(applyImportAction, null);
  const [cancelState, cancel] = useActionState<ImportFormState, FormData>(cancelImportAction, null);

  if (state?.done) {
    const { created, updated, skipped } = state.done;
    return (
      <div role="status" className="rounded-md bg-surface-muted px-4 py-3 text-sm">
        <p className="font-medium">İçe aktarma uygulandı; menü güncellendi.</p>
        <p className="mt-1">
          {`Yeni ürün: ${formatNumber(created)} · Güncellenen: ${formatNumber(updated)} · Atlanan satır: ${formatNumber(skipped)}`}
        </p>
        <Link
          href={`/panel/${slug}/urunler` as never}
          className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
        >
          Ürünlere git
        </Link>
      </div>
    );
  }
  if (!pending) return null;

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="venueId" value={venueId} />
        <input type="hidden" name="jobId" value={jobId} />
        <FormAlert message={state?.message ?? cancelState?.message} />
        {invalid > 0 && validCount > 0 ? (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Hatalı satırlar varken</legend>
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="radio"
                name="kip"
                value="all"
                defaultChecked
                className="size-5 shrink-0"
              />
              <span>Hiçbirini uygulama (önerilen; dosyayı düzeltip yeniden yükleyin)</span>
            </label>
            <label className="flex min-h-11 items-center gap-3">
              <input type="radio" name="kip" value="valid" className="size-5 shrink-0" />
              <span>
                Yalnızca geçerli {formatNumber(validCount)} satırı uygula, hatalıları atla
              </span>
            </label>
          </fieldset>
        ) : (
          <input type="hidden" name="kip" value="all" />
        )}
        {validCount > 0 ? (
          <SubmitButton pending="Uygulanıyor…" className="w-full sm:w-auto sm:self-start">
            Uygula
          </SubmitButton>
        ) : (
          <p className="text-sm text-muted-foreground">
            Uygulanabilecek satır yok; dosyayı düzeltip yeniden yükleyin.
          </p>
        )}
      </form>
      <form action={cancel}>
        <input type="hidden" name="venueId" value={venueId} />
        <input type="hidden" name="mekan" value={slug} />
        <input type="hidden" name="jobId" value={jobId} />
        <SubmitButton pending="İptal ediliyor…" variant="secondary" className="w-full sm:w-auto">
          İptal et
        </SubmitButton>
      </form>
    </div>
  );
}
