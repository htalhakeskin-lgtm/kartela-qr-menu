import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { formatDateTime, formatNumber } from "@/lib/format";
import { IMPORT_STATUS_LABELS, importJobView, importSummary } from "@/server/panel/imports";
import { requireVenuePage } from "@/server/panel/session";

import { ApplyForm } from "../import-forms";

export const metadata: Metadata = { title: "İçe aktarma önizlemesi" };

/**
 * SCR-115 (D-33; REQ-030, BR-AKT-001): every row checked against the venue as it is now; faulty
 * rows first-class in the list with the column and the reason, then apply or cancel.
 */
export default async function ImportJobPage({
  params,
}: {
  params: Promise<{ mekan: string; is: string }>;
}) {
  const { mekan, is } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="İçe aktarma önizlemesi" />;
  if (!z.uuid().safeParse(is).success) notFound();
  const view = await importJobView(venue.id, is);
  if (!view) notFound();
  const { job, checks } = view;
  const summary = importSummary(checks);
  const pending = job.status === "pending";

  return (
    <>
      <Link
        href={`/panel/${venue.slug}/ice-aktar` as never}
        className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
      >
        ← İçe aktar
      </Link>
      <header className="mt-2">
        <h1 className="text-2xl font-semibold tracking-tight break-all">{job.fileName}</h1>
        <p className="mt-1 text-muted-foreground">
          {IMPORT_STATUS_LABELS[job.status] ?? job.status} · {formatNumber(job.count)} satır ·{" "}
          {formatDateTime(job.createdAt)}
        </p>
      </header>

      {pending ? (
        <dl className="mt-6 grid grid-cols-3 gap-3">
          {[
            ["Yeni ürün", summary.create],
            ["Güncellenecek", summary.update],
            ["Hatalı satır", summary.invalid],
          ].map(([label, count]) => (
            <div key={label} className="rounded-lg border border-border bg-surface px-3 py-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd
                className={`text-2xl font-semibold tabular-nums ${label === "Hatalı satır" && Number(count) > 0 ? "text-danger" : ""}`}
              >
                {formatNumber(Number(count))}
              </dd>
            </div>
          ))}
        </dl>
      ) : job.result ? (
        <p className="mt-6">
          {`Uygulandı (${job.appliedAt ? formatDateTime(job.appliedAt) : ""}): ${formatNumber(job.result.created)} yeni ürün, ${formatNumber(job.result.updated)} güncelleme, ${formatNumber(job.result.skipped)} atlanan satır.`}
        </p>
      ) : null}

      <div className="mt-6">
        <PanelCard id="uygula" title={pending ? "Uygula" : "Sonuç"}>
          <ApplyForm
            venueId={venue.id}
            slug={venue.slug}
            jobId={job.id}
            invalid={summary.invalid}
            validCount={summary.create + summary.update}
            pending={pending}
          />
          {!pending ? (
            <p className="text-sm text-muted-foreground">
              Bu dosya işlendi. Yeniden içe aktarmak için dosyayı yeniden yükleyin.
            </p>
          ) : null}
        </PanelCard>
      </div>

      {checks.length > 0 ? (
        <section aria-labelledby="satirlar" className="mt-8">
          <h2 id="satirlar" className="text-base font-semibold">
            Satırlar
          </h2>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {checks.map((check) => (
              <li key={check.line} className="px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="min-w-0 font-medium break-words">
                    <span className="me-2 text-sm text-muted-foreground tabular-nums">
                      {`Satır ${String(check.line)}`}
                    </span>
                    {check.name}
                  </p>
                  <span
                    className={`text-sm ${check.values ? "text-muted-foreground" : "font-medium text-danger"}`}
                  >
                    {check.values
                      ? check.action === "create"
                        ? "Yeni ürün"
                        : `Güncellenecek${check.code ? ` (${check.code})` : ""}`
                      : "Hatalı"}
                  </span>
                </div>
                {check.errors.length > 0 ? (
                  <ul className="mt-1 text-sm text-danger">
                    {check.errors.map((error) => (
                      <li key={error.column}>
                        <span className="font-medium">{error.label}:</span>{" "}
                        {error.messages.join(" ")}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
