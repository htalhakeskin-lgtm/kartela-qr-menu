"use client";

import { type RefObject, useEffect, useRef, useState, useTransition } from "react";

import { LOCALE_NAMES } from "@/config/locale-names";
import { PREVIEW_ITEM, PREVIEW_READY } from "@/platform/menu/preview";

import { previewItemAction, type PreviewState } from "./actions";

/**
 * SCR-120 (D-36, REQ-032): the product as the visitor's phone would show it, before saving. The
 * form's values go to the server (same checks as saving, nothing written); the theme's preview
 * page, framed at 390 px on the panel's own origin, draws the row and the open panel.
 */
export function PreviewButton({
  form,
  locales,
}: {
  form: RefObject<HTMLFormElement | null>;
  locales: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [locale, setLocale] = useState(locales[0] ?? "tr");
  const [state, setState] = useState<PreviewState | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const load = (lang: string) => {
    const element = form.current;
    if (!element) return;
    const data = new FormData(element);
    data.set("onizlemeDil", lang);
    start(async () => {
      setState(await previewItemAction(data));
      if (!dialog.current?.open) dialog.current?.showModal();
    });
  };

  // The frame announces itself once per page load; the draft goes to it then and on every refresh.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type === PREVIEW_READY) {
        setReady(frame.current.getAttribute("src"));
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
    };
  }, []);
  useEffect(() => {
    if (state?.ok && ready === state.path) {
      frame.current?.contentWindow?.postMessage(
        { type: PREVIEW_ITEM, item: state.item },
        window.location.origin,
      );
    }
  }, [state, ready]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          load(locale);
        }}
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-control-border bg-surface px-4 text-sm font-medium md:w-auto"
      >
        {pending && !state ? "Hazırlanıyor…" : "Önizle"}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="onizleme-baslik"
        onClose={() => {
          setState(null);
          setReady(null);
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-surface-muted text-foreground backdrop:bg-black/50 md:m-auto md:h-[min(56rem,calc(100dvh-2rem))] md:w-[30rem] md:rounded-xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface px-4 py-2">
            <h2
              id="onizleme-baslik"
              className="basis-full text-base font-semibold md:mr-auto md:basis-auto"
            >
              Önizleme <span className="font-normal text-muted-foreground">· kaydedilmedi</span>
            </h2>
            {locales.length > 1 ? (
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only">Dil</span>
                <select
                  value={locale}
                  onChange={(event) => {
                    setLocale(event.target.value);
                    load(event.target.value);
                  }}
                  className="min-h-11 rounded-md border border-control-border bg-surface px-2 text-base"
                >
                  {locales.map((entry) => (
                    <option key={entry} value={entry}>
                      {LOCALE_NAMES[entry] ?? entry}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <button
              type="button"
              onClick={() => {
                load(locale);
              }}
              disabled={pending}
              className="min-h-11 rounded-md px-3 text-sm font-medium underline underline-offset-4"
            >
              {pending ? "Yenileniyor…" : "Yenile"}
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="ml-auto min-h-11 rounded-md border border-control-border px-3 text-sm font-medium"
            >
              Kapat
            </button>
          </div>
          {state && !state.ok ? (
            <p role="alert" className="m-4 rounded-md bg-surface px-3 py-2.5 text-sm">
              {state.message}
            </p>
          ) : null}
          {state?.ok ? (
            <div className="flex min-h-0 flex-1 justify-center md:p-4">
              <iframe
                ref={frame}
                src={state.path}
                title="Ziyaretçinin telefonunda ürün"
                className="h-full w-full max-w-[390px] border-border bg-background md:max-w-[406px] md:rounded-[1.75rem] md:border-8 md:border-foreground"
              />
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
