"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { FormAlert } from "@/components/panel/ui";

import { revertPricesAction } from "./actions";

/**
 * The undo of a bulk update (BR-FYT-004): lines that still hold the update's value go back; a
 * line changed since is left as it is and listed here.
 */
export function RevertForm({
  venueId,
  batchId,
  reverted,
}: {
  venueId: string;
  batchId: string;
  /** Already undone: only this form's own result is shown (it stays mounted to show it). */
  reverted: boolean;
}) {
  const [state, action] = useActionState(revertPricesAction, null);

  if (state?.done) {
    const { applied, skipped } = state.done;
    return (
      <div role="status" className="rounded-md bg-surface-muted px-4 py-3 text-sm">
        <p>{`${String(applied)} fiyat eski hâline döndü.`}</p>
        {skipped.length > 0 ? (
          <>
            <p className="mt-2">
              {`${String(skipped.length)} fiyat o günden sonra değiştiği için olduğu gibi bırakıldı:`}
            </p>
            <ul className="mt-1 list-disc ps-5">
              {skipped.map((line, index) => (
                <li key={`${line.itemName}-${String(index)}`}>
                  {line.itemName}
                  {line.reason === "removed" ? " (fiyat satırı silinmiş)" : " (elle değişmiş)"}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    );
  }

  if (reverted) return null;

  return (
    <form
      action={action}
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        if (!window.confirm("Bu toplu güncelleme geri alınsın mı?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="batchId" value={batchId} />
      <FormAlert message={state?.message} />
      <p className="text-sm text-muted-foreground">
        Geri alma yalnızca hâlâ bu güncellemenin yazdığı değerdeki fiyatları değiştirir; sonradan
        elle değiştirilenler olduğu gibi kalır.
      </p>
      <div>
        <SubmitButton pending="Geri alınıyor…" variant="danger" className="w-full md:w-auto">
          Toplu güncellemeyi geri al
        </SubmitButton>
      </div>
    </form>
  );
}
