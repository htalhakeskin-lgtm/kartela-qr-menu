import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { NoPermission } from "@/components/panel/no-permission";
import { formatDateTime, formatMoney } from "@/lib/format";
import { BATCH_KIND_LABELS, lineTitle, priceBatchView } from "@/server/panel/prices";
import { requireVenuePage } from "@/server/panel/session";

import { RevertForm } from "../revert-form";

export const metadata: Metadata = { title: "Fiyat değişikliği" };

/** SCR-113 (D-30): one batch of the price history; a bulk batch can be undone (BR-FYT-004). */
export default async function PriceBatchPage({
  params,
}: {
  params: Promise<{ mekan: string; parti: string }>;
}) {
  const { mekan, parti } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "prices.edit");
  if (!allowed) return <NoPermission title="Fiyat değişikliği" />;
  if (!z.uuid().safeParse(parti).success) notFound();
  const view = await priceBatchView(venue.id, parti);
  if (!view) notFound();
  const { batch, changes } = view;
  const base = `/panel/${venue.slug}/fiyatlar`;
  const title = `${BATCH_KIND_LABELS[batch.kind] ?? batch.kind}${batch.summary ? ` · ${batch.summary}` : ""}`;

  return (
    <>
      <Link
        href={base as never}
        className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
      >
        ← Fiyatlar
      </Link>
      <header className="mt-2">
        <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
        <p className="mt-1 text-muted-foreground">
          {batch.actor} · {formatDateTime(batch.createdAt)}
          {batch.revertedAt ? ` · ${formatDateTime(batch.revertedAt)} tarihinde geri alındı` : ""}
        </p>
        {batch.revertsId ? (
          <p className="mt-1 text-sm">
            <Link
              href={`${base}/${batch.revertsId}` as never}
              className="underline underline-offset-4"
            >
              Geri alınan toplu güncelleme
            </Link>
          </p>
        ) : null}
      </header>

      <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-surface">
        {changes.map((change) => (
          <li
            key={change.itemPriceId}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3"
          >
            <span className="flex min-w-0 flex-col">
              <span className="break-words">{lineTitle(change)}</span>
              {change.currentMinor === null ? (
                <span className="text-sm text-muted-foreground">Bu fiyat satırı silindi.</span>
              ) : change.currentMinor !== change.newMinor ? (
                <span className="text-sm text-muted-foreground">
                  Şimdi {formatMoney(change.currentMinor)}
                </span>
              ) : null}
            </span>
            <span className="text-sm tabular-nums">
              <span className="text-muted-foreground">{formatMoney(change.oldMinor)}</span>
              {" → "}
              <span className="font-medium">{formatMoney(change.newMinor)}</span>
            </span>
          </li>
        ))}
      </ul>

      {batch.kind === "bulk" ? (
        <div className="mt-6">
          <RevertForm venueId={venue.id} batchId={batch.id} reverted={batch.revertedAt !== null} />
        </div>
      ) : null}
    </>
  );
}
