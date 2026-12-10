"use client";

import { type ComponentType, Suspense, useEffect, useState } from "react";

import { PREVIEW_ITEM, PREVIEW_READY } from "../../menu/preview";
import type { ItemView, VenueView } from "../../menu/view";
import type { ItemCardProps, ItemSheetProps } from "../contract";

type PreviewSlots = {
  ItemCard: ComponentType<ItemCardProps>;
  ItemSheet: ComponentType<ItemSheetProps>;
};

function isItemView(value: unknown): value is ItemView {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<ItemView>;
  return typeof item.id === "string" && typeof item.name === "object" && Array.isArray(item.prices);
}

/**
 * Preview page body (D-36; REQ-032, SCR-120): the unsaved product the panel sends, as a row of the
 * quick menu with its panel open, in the venue's theme. Only the parent window on the same origin
 * may send it; on its own the page shows nothing but a quiet line.
 */
export function ItemPreview({ venue, slots }: { venue: VenueView; slots: PreviewSlots }) {
  const [item, setItem] = useState<ItemView | null>(null);
  const [open, setOpen] = useState(true);
  // Each message is a new draft: the panel remounts so its own state (options, size) starts over.
  const [round, setRound] = useState(0);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const data = event.data as { type?: unknown; item?: unknown } | null;
      if (data?.type !== PREVIEW_ITEM || !isItemView(data.item)) return;
      setItem(data.item);
      setRound((value) => value + 1);
      setOpen(true);
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    }
    return () => {
      window.removeEventListener("message", onMessage);
    };
  }, []);

  if (!item) {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-sm text-muted-foreground">
        <p>…</p>
      </main>
    );
  }
  return (
    <main className="mx-auto min-h-dvh max-w-[45rem] px-4 py-6" data-onizleme={item.id}>
      <slots.ItemCard
        item={item}
        variant="satir"
        venue={venue}
        status={null}
        onOpen={() => {
          setOpen(true);
        }}
      />
      <Suspense fallback={null}>
        {open ? (
          <slots.ItemSheet
            key={round}
            item={item}
            venue={venue}
            status={null}
            onClose={() => {
              setOpen(false);
            }}
            onOpenItem={() => undefined}
          />
        ) : null}
      </Suspense>
    </main>
  );
}
