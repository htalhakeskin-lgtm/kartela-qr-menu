import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass, PanelCard } from "@/components/panel/ui";
import { IMPORT_LIMITS } from "@/config/limits";
import { formatDateTime, formatNumber } from "@/lib/format";
import { IMPORT_COLUMNS } from "@/server/panel/import-rows";
import { IMPORT_STATUS_LABELS, importsView } from "@/server/panel/imports";
import { requireVenuePage } from "@/server/panel/session";

import { UploadForm } from "./import-forms";

export const metadata: Metadata = { title: "İçe aktar" };

/** SCR-115 (D-33; REQ-030): template, upload, and the last imports. */
export default async function ImportPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="İçe aktar" />;
  const jobs = await importsView(venue.id);
  const base = `/panel/${venue.slug}/ice-aktar`;

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">İçe aktar</h1>
        <p className="mt-1 text-muted-foreground">
          Ürünleri bir tablodan toplu ekleyin ya da güncelleyin. Her satır ürün formunun
          kurallarıyla denetlenir; uygulamadan önce önizlemede görürsünüz.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PanelCard id="yukle" title="Dosya yükle">
          <UploadForm venueId={venue.id} slug={venue.slug} maxRows={IMPORT_LIMITS.maxRows} />
        </PanelCard>
        <PanelCard
          id="sablon"
          title="Şablon"
          description="Excel'de açılır; doldurup CSV ya da XLSX olarak kaydedin."
        >
          <a
            href={`${base}/sablon`}
            download
            className={buttonClass("secondary", "w-full sm:w-auto")}
          >
            Şablonu indir (CSV)
          </a>
          <dl className="mt-4 divide-y divide-border text-sm">
            {IMPORT_COLUMNS.filter((column) => column.help).map((column) => (
              <div key={column.key} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-3">
                <dt className="shrink-0 font-medium sm:w-28">{column.label}</dt>
                <dd className="text-muted-foreground">{column.help}</dd>
              </div>
            ))}
          </dl>
        </PanelCard>
      </div>

      <section aria-labelledby="gecmis" className="mt-8">
        <h2 id="gecmis" className="text-base font-semibold">
          Son içe aktarmalar
        </h2>
        {jobs.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Henüz dosya yüklenmedi.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link
                  href={`${base}/${job.id}` as never}
                  className="flex min-h-11 flex-col gap-0.5 px-4 py-3 hover:bg-surface-muted sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="min-w-0 font-medium break-all">{job.fileName}</span>
                  <span className="text-sm text-muted-foreground">
                    {IMPORT_STATUS_LABELS[job.status] ?? job.status}
                    {job.result
                      ? ` · ${formatNumber(job.result.created)} yeni, ${formatNumber(job.result.updated)} güncelleme`
                      : ""}
                    {` · ${formatDateTime(job.createdAt)}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
