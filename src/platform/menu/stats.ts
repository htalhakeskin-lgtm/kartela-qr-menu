"use client";

import { useEffect, useRef } from "react";

/**
 * The menu page's side of the cookieless statistics (D-34; REQ-031, BR-IST-001). Events go out
 * with navigator.sendBeacon and are never awaited; nothing is stored about the visitor except a
 * per-tab flag (sessionStorage) so a reload is not a second scan. No Zod here: the server checks.
 */
const ENDPOINT = "/api/olay";

export function sendStat(event: Record<string, string>): void {
  try {
    const body = JSON.stringify(event);
    if (typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(ENDPOINT, body);
    } else {
      void fetch(ENDPOINT, { method: "POST", body, keepalive: true }).catch(() => undefined);
    }
  } catch {
    // statistics never break the menu
  }
}

/** Waits this long after the last keystroke before a search that found nothing is counted. */
const MISS_DELAY_MS = 1_500;

export function useMenuStats({
  slug,
  locale,
  openItemId,
  missQuery,
}: {
  slug: string;
  locale: string;
  /** The product whose panel is open, if any. */
  openItemId: string | null;
  /** The current query when it found nothing (null otherwise). */
  missQuery: string | null;
}) {
  useEffect(() => {
    const key = `kt-olay-${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage blocked: count anyway, once per page load
    }
    const code = new URLSearchParams(window.location.search).get("b");
    sendStat(code ? { t: "scan", m: slug, l: locale, b: code } : { t: "scan", m: slug, l: locale });
  }, [slug, locale]);

  useEffect(() => {
    if (openItemId) sendStat({ t: "view", m: slug, i: openItemId });
  }, [slug, openItemId]);

  const sent = useRef(new Set<string>());
  useEffect(() => {
    if (!missQuery) return;
    const timer = window.setTimeout(() => {
      const term = missQuery.trim();
      if (sent.current.has(term)) return;
      sent.current.add(term);
      sendStat({ t: "miss", m: slug, q: term });
    }, MISS_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [slug, missQuery]);
}
