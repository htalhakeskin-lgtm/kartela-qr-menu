"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/panel/submit-button";
import { Field, FormAlert } from "@/components/panel/ui";

import {
  type ContextFormState,
  createContextAction,
  createRangeAction,
  removeContextAction,
  saveContextAction,
} from "./actions";

/**
 * SCR-114 (D-31): add one context, add a numbered range, edit or delete one. The code is what the
 * QR carries; left empty it is made from the kind and the name (Masa 12 → M12).
 */
export type KindOption = [value: string, label: string];

const SELECT =
  "min-h-11 w-full rounded-md border border-control-border bg-surface px-3 text-base text-foreground";

function KindSelect({
  id,
  name,
  kinds,
  value,
}: {
  id: string;
  name: string;
  kinds: KindOption[];
  value: string | undefined;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Tür
      </label>
      <select id={id} name={name} defaultValue={value ?? "table"} className={SELECT}>
        {kinds.map(([kind, label]) => (
          <option key={kind} value={kind}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Status({ state }: { state: ContextFormState }) {
  return (
    <>
      <FormAlert message={state?.message} />
      {state?.done ? (
        <p role="status" className="text-sm text-muted-foreground">
          {state.done}
        </p>
      ) : null}
    </>
  );
}

export function AddContextForm({ venueId, kinds }: { venueId: string; kinds: KindOption[] }) {
  const [state, action] = useActionState(createContextAction, null);
  const values = state?.done ? {} : (state?.values ?? {});
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="venueId" value={venueId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <KindSelect id="alan-tur" name="tur" kinds={kinds} value={values.tur} />
        <Field
          label="Ad ya da numara"
          name="ad"
          defaultValue={values.ad}
          error={errors.ad}
          maxLength={40}
          autoComplete="off"
        />
        <Field
          label="Bölge (isteğe bağlı)"
          name="bolge"
          defaultValue={values.bolge}
          error={errors.bolge}
          maxLength={40}
          autoComplete="off"
        />
        <Field
          label="Kod (isteğe bağlı)"
          name="kod"
          defaultValue={values.kod}
          error={errors.kod}
          maxLength={16}
          autoComplete="off"
          autoCapitalize="characters"
          hint="Boş bırakılırsa türden ve addan yapılır: Masa 12 → M12."
        />
      </div>
      <Status state={state} />
      <div>
        <SubmitButton pending="Ekleniyor…" className="w-full sm:w-auto">
          Ekle
        </SubmitButton>
      </div>
    </form>
  );
}

export function RangeForm({ venueId, kinds }: { venueId: string; kinds: KindOption[] }) {
  const [state, action] = useActionState(createRangeAction, null);
  const values = state?.done ? {} : (state?.values ?? {});
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="venueId" value={venueId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <KindSelect id="alan-aralikTur" name="aralikTur" kinds={kinds} value={values.aralikTur} />
        <Field
          label="Bölge (isteğe bağlı)"
          name="aralikBolge"
          defaultValue={values.aralikBolge}
          error={errors.aralikBolge}
          maxLength={40}
          autoComplete="off"
        />
        <Field
          label="İlk numara"
          name="ilk"
          inputMode="numeric"
          defaultValue={values.ilk}
          error={errors.ilk}
          autoComplete="off"
        />
        <Field
          label="Son numara"
          name="son"
          inputMode="numeric"
          defaultValue={values.son}
          error={errors.son}
          autoComplete="off"
        />
      </div>
      <Status state={state} />
      <div>
        <SubmitButton pending="Ekleniyor…" variant="secondary" className="w-full sm:w-auto">
          Aralığı ekle
        </SubmitButton>
      </div>
    </form>
  );
}

export function EditContextForm({
  venueId,
  context,
  kinds,
}: {
  venueId: string;
  context: { id: string; code: string; kind: string; name: string; zone: string | null };
  kinds: KindOption[];
}) {
  const [state, action] = useActionState(saveContextAction, null);
  const [removeState, remove] = useActionState(removeContextAction, null);
  const values = state?.values ?? {};
  const errors = state?.fieldErrors ?? {};
  const prefix = `k-${context.id}`;
  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="venueId" value={venueId} />
        <input type="hidden" name="contextId" value={context.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <KindSelect
            id={`${prefix}-tur`}
            name="tur"
            kinds={kinds}
            value={values.tur ?? context.kind}
          />
          <Field
            label="Ad ya da numara"
            name="ad"
            id={`${prefix}-ad`}
            defaultValue={values.ad ?? context.name}
            error={errors.ad}
            maxLength={40}
            autoComplete="off"
          />
          <Field
            label="Bölge (isteğe bağlı)"
            name="bolge"
            id={`${prefix}-bolge`}
            defaultValue={values.bolge ?? context.zone ?? ""}
            error={errors.bolge}
            maxLength={40}
            autoComplete="off"
          />
          <Field
            label="Kod"
            name="kod"
            id={`${prefix}-kod`}
            defaultValue={values.kod ?? context.code}
            error={errors.kod}
            maxLength={16}
            autoComplete="off"
            hint="Kod değişirse basılı QR'lar artık bu kaydı göstermez."
          />
        </div>
        <Status state={state} />
        <div>
          <SubmitButton pending="Kaydediliyor…" className="w-full sm:w-auto">
            Kaydet
          </SubmitButton>
        </div>
      </form>
      <form
        action={remove}
        onSubmit={(event) => {
          if (!window.confirm("Bu kayıt silinsin mi? Basılı QR'ı artık hiçbir yeri göstermez.")) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="venueId" value={venueId} />
        <input type="hidden" name="contextId" value={context.id} />
        <FormAlert message={removeState?.message} />
        <SubmitButton pending="Siliniyor…" variant="danger" className="w-full sm:w-auto">
          Sil
        </SubmitButton>
      </form>
    </div>
  );
}
