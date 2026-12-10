"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * The date on a printed list (REQ-029): the day it is printed, in the venue's time zone and the
 * page's language. The page itself is static (ADR-0005), so the date is filled in the browser;
 * the server's HTML carries an empty slot, never a stale build date.
 */
export function PrintDate({
  label,
  locale,
  timeZone,
}: {
  label: string;
  locale: string;
  timeZone: string;
}) {
  const date = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone }).format(
        new Date(Math.floor(Date.now() / 60_000) * 60_000),
      ),
    () => null,
  );
  return (
    <p className="text-sm text-muted-foreground">
      {label}: <span>{date ?? "…"}</span>
    </p>
  );
}
