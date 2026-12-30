"use client";

import { useActionState, useId } from "react";

import { uiText } from "../../i18n/ui";
import type { MenuView, VenueView } from "../../menu/view";
import { localeHome, menuHref, useVenueBase } from "./shell";
import { SiteFooter } from "./site-footer";
import type { QuickMenuSlots } from "./slots";
import { T } from "./text";

/**
 * The password menu's gate (SCR-006; REQ-033, BR-GZL-001): one field, checked on the server.
 * The page passes the server action in; a right password sets the session cookie and the page
 * reloads into the menu. Nothing about the menu's content is on this page.
 */
export type UnlockResult = { ok: true } | { ok: false; code: string; message: string };
export type UnlockAction = (input: {
  mekan: string;
  bolum: string;
  sifre: string;
}) => Promise<UnlockResult>;

export function SecretGate({
  venue,
  menu,
  hint,
  unlock,
  slots,
}: {
  venue: VenueView;
  menu: MenuView;
  /** Demo venues: the password, printed under the form (it is no secret there). */
  hint: string | null;
  unlock: UnlockAction;
  slots: Pick<QuickMenuSlots, "Shell">;
}) {
  const ui = uiText(venue.locale);
  const base = useVenueBase(venue.slug);
  const home = menuHref(localeHome(base, venue.locale, venue.defaultLocale), venue);
  const errorId = useId();
  const [error, submit, pending] = useActionState(
    async (_previous: string | null, form: FormData): Promise<string | null> => {
      const sifre = form.get("sifre");
      if (typeof sifre !== "string" || sifre.length === 0) return ui.secret.wrong;
      try {
        const result = await unlock({ mekan: venue.slug, bolum: menu.slug, sifre });
        if (result.ok) {
          window.location.replace(window.location.href);
          return null;
        }
        if (result.code === "BR-GZL-001") return ui.secret.wrong;
        if (result.code === "rateLimited") {
          return ui.secret.tooMany(Number.parseInt(result.message, 10) || 10);
        }
        return ui.secret.failed;
      } catch {
        return ui.secret.failed;
      }
    },
    null,
  );

  return (
    <slots.Shell venue={venue} view="hizli">
      <div className="mx-auto max-w-[45rem] px-4">
        <main id="icerik" className="pb-16">
          <div className="mx-auto max-w-sm pt-12 md:pt-20">
            <p className="text-sm font-medium text-muted-foreground">{ui.secret.locked}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              <T text={menu.name} page={venue.locale} />
            </h1>
            <p className="mt-3 text-muted-foreground">{ui.secret.lead}</p>
            <form action={submit} className="mt-8" noValidate>
              <label htmlFor="sifre" className="block text-sm font-medium">
                {ui.secret.password}
              </label>
              <input
                id="sifre"
                name="sifre"
                type="password"
                required
                maxLength={64}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className="mt-2 block min-h-12 w-full rounded-md border border-border bg-surface px-3 text-base"
              />
              {error ? (
                <p id={errorId} role="alert" className="mt-2 text-sm text-foreground">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={pending}
                className="mt-4 min-h-12 w-full rounded-md bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-60"
              >
                {ui.secret.open}
              </button>
            </form>
            {hint ? (
              <p className="mt-4 text-sm text-muted-foreground">
                {ui.secret.demoHint}: <span className="font-mono text-foreground">{hint}</span>
              </p>
            ) : null}
            <a
              href={home}
              className="mt-8 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4"
            >
              {ui.secret.back}
            </a>
          </div>
          <SiteFooter venue={venue} />
        </main>
      </div>
    </slots.Shell>
  );
}

/** The way back from an opened password menu to the venue's menu (preview prefix included). */
export function BackToMenu({ venue }: { venue: VenueView }) {
  const base = useVenueBase(venue.slug);
  return (
    <a
      href={menuHref(localeHome(base, venue.locale, venue.defaultLocale), venue)}
      className="mt-6 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4"
    >
      {uiText(venue.locale).secret.back}
    </a>
  );
}
