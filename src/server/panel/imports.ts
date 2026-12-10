import "server-only";

import { z } from "zod";

import { IMPORT_LIMITS, rateLimits } from "@/config/limits";
import { fail, ok, type Result } from "@/lib/result";
import { slugify } from "@/lib/text";
import { venueAction, type VenueContext } from "@/server/action";
import {
  closeImportJob,
  importJobById,
  type ImportResult,
  insertImportJob,
  insertItem,
  insertPriceBatch,
  itemDetail,
  itemIdsBySlug,
  itemSlugTaken,
  listImportJobs,
  type PriceLineChange,
  recordAudit,
  recordPriceChanges,
  replacePrices,
  type SectionChoice,
  sectionChoices,
  setItemSections,
  type TenantTx,
  updateItem,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import {
  COLUMN_LABELS,
  columnOfField,
  IMPORT_FILE_MESSAGES,
  type ImportColumn,
  itemFields,
  readImportFile,
  type RowErrors,
  rowFields,
  tableRows,
} from "./import-rows";
import { parseItemForm } from "./items";

/**
 * Product import (SCR-115, D-33; REQ-030, BR-AKT-001): upload → every row checked with the
 * product form's rules → preview → apply. By default a file with any faulty row applies nothing
 * (all or nothing); the manager may choose to apply only the valid rows. Applying checks the rows
 * again against the venue as it is then and writes in one transaction.
 */
export type ImportMode = "all" | "valid";

type Parsed = NonNullable<ReturnType<typeof parseItemForm>["values"]>;

export type RowCheck = {
  /** Spreadsheet line (the header is line 1). */
  line: number;
  name: string;
  code: string | null;
  action: "create" | "update";
  itemId: string | null;
  version: number | null;
  errors: { column: ImportColumn; label: string; messages: string[] }[];
  values: Parsed | null;
};

const CODE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function checkRows(tx: TenantTx, rows: readonly Record<string, string>[]) {
  const sections: SectionChoice[] = await sectionChoices(tx);
  const codes = rows.map((row) => row.kod?.trim() ?? "").filter(Boolean);
  const known = await itemIdsBySlug(tx, codes);
  const firstLine = new Map<string, number>();
  const checks: RowCheck[] = [];

  for (const [index, row] of rows.entries()) {
    const line = index + 2;
    const code = row.kod?.trim() || null;
    const errors: RowErrors = {};
    const itemId = code ? (known.get(code) ?? null) : null;
    const detail = itemId ? await itemDetail(tx, itemId) : null;

    if (code) {
      const earlier = firstLine.get(code);
      if (earlier)
        (errors.kod ??= []).push(`Bu kod dosyada daha önce geçiyor (satır ${String(earlier)}).`);
      else firstLine.set(code, line);
      if (!itemId && !CODE.test(code)) {
        (errors.kod ??= []).push(
          "Kod küçük harf, rakam ve tireden oluşmalı (ör. mercimek-corbasi).",
        );
      }
    }

    const { fields, errors: cellErrors } = rowFields(
      row,
      detail ? itemFields(detail) : {},
      sections,
    );
    for (const [column, messages] of Object.entries(cellErrors) as [ImportColumn, string[]][]) {
      (errors[column] ??= []).push(...messages);
    }
    const parsed = parseItemForm(fields);
    for (const [field, messages] of Object.entries(parsed.errors)) {
      const column = columnOfField(field);
      const list = (messages ?? []).map((message) =>
        column === "ad" && message.startsWith("Türkçe metin zorunlu") ? "Ad zorunlu." : message,
      );
      (errors[column] ??= []).push(...list);
    }

    const errorList = (Object.entries(errors) as [ImportColumn, string[]][])
      .filter(([, messages]) => messages.length > 0)
      .map(([column, messages]) => ({ column, label: COLUMN_LABELS[column], messages }));
    checks.push({
      line,
      name: row.ad?.trim() || detail?.item.name.tr || "—",
      code,
      action: detail ? "update" : "create",
      itemId: detail ? detail.item.id : null,
      version: detail ? detail.item.version : null,
      errors: errorList,
      values: errorList.length === 0 ? parsed.values : null,
    });
  }
  return checks;
}

export function importSummary(checks: readonly RowCheck[]) {
  return {
    create: checks.filter((check) => check.values && check.action === "create").length,
    update: checks.filter((check) => check.values && check.action === "update").length,
    invalid: checks.filter((check) => !check.values).length,
  };
}

function audit(
  ctx: VenueContext,
  action: string,
  jobId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "import_job",
    entityId: jobId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

const createJob = venueAction({
  permission: "content.edit",
  rateLimit: rateLimits.upload,
  schema: z.object({
    venueId: z.uuid(),
    fileName: z.string().min(1).max(200),
    rows: z
      .array(z.record(z.string(), z.string().max(2000)))
      .min(1)
      .max(IMPORT_LIMITS.maxRows),
  }),
  handler: async (input, ctx) => {
    const id = await insertImportJob(ctx.tx, ctx.venueId, {
      fileName: input.fileName,
      rows: input.rows,
      actorId: ctx.session.user.id,
    });
    await audit(ctx, "content.import_uploaded", id, {
      file: { from: null, to: input.fileName },
      rows: { from: null, to: input.rows.length },
    });
    return ok({ id });
  },
});

/** The upload form: reads the file outside any transaction, then stores its cells as a job. */
export async function uploadImport(
  fields: Record<string, unknown>,
  file: unknown,
): Promise<Result<{ id: string }>> {
  const venueId = typeof fields.venueId === "string" ? fields.venueId : "";
  if (!(file instanceof File) || file.size === 0) {
    return fail("validation", { fieldErrors: { dosya: ["Bir CSV ya da XLSX dosyası seçin."] } });
  }
  if (file.size > IMPORT_LIMITS.maxBytes) {
    return fail("validation", { fieldErrors: { dosya: [IMPORT_FILE_MESSAGES.size] } });
  }
  const read = await readImportFile(file.name, new Uint8Array(await file.arrayBuffer()));
  const table = read.ok ? tableRows(read.table) : read;
  if (!table.ok) {
    return fail("validation", { fieldErrors: { dosya: [IMPORT_FILE_MESSAGES[table.error]] } });
  }
  return createJob({ venueId, fileName: file.name.slice(0, 200), rows: table.rows });
}

async function writeRow(
  ctx: VenueContext,
  check: RowCheck,
  values: Parsed,
): Promise<{ itemId: string; changes: PriceLineChange[] }> {
  const { prices, sectionIds, ...itemValues } = values;
  const known = new Set((await sectionChoices(ctx.tx)).map((section) => section.id));
  let itemId = check.itemId;
  if (!itemId || check.version === null) {
    const base = check.code ?? (slugify(values.name.tr) || "urun");
    let slug = base;
    for (let n = 2; await itemSlugTaken(ctx.tx, slug); n += 1) slug = `${base}-${String(n)}`;
    itemId = await insertItem(ctx.tx, ctx.venueId, slug, itemValues);
  } else if (!(await updateItem(ctx.tx, itemId, check.version, itemValues))) {
    throw new Error("import row changed while applying");
  }
  const changes = await replacePrices(ctx.tx, ctx.venueId, itemId, prices);
  await setItemSections(
    ctx.tx,
    ctx.venueId,
    itemId,
    sectionIds.filter((id) => known.has(id)),
  );
  return { itemId, changes };
}

export const applyImport = venueAction({
  permission: "content.edit",
  refresh: ["menu"],
  schema: z.object({ venueId: z.uuid(), jobId: z.uuid(), kip: z.enum(["all", "valid"]) }),
  handler: async (input, ctx) => {
    const job = await importJobById(ctx.tx, input.jobId);
    if (!job) return fail("notFound");
    if (job.status !== "pending") return fail("conflict", { message: "Bu dosya zaten işlendi." });
    const checks = await checkRows(ctx.tx, job.rows);
    const summary = importSummary(checks);
    if (input.kip === "all" && summary.invalid > 0) {
      return fail("BR-AKT-001");
    }
    const valid = checks.filter((check) => check.values);
    if (valid.length === 0)
      return fail("validation", { message: "Uygulanacak geçerli satır yok." });

    const priceChanges: (PriceLineChange & { itemId: string })[] = [];
    for (const check of valid) {
      if (!check.values) continue;
      const { itemId, changes } = await writeRow(ctx, check, check.values);
      priceChanges.push(...changes.map((change) => ({ ...change, itemId })));
    }
    if (priceChanges.length > 0) {
      // Changed prices join the price history (REQ-027) as one batch.
      const batchId = await insertPriceBatch(ctx.tx, ctx.venueId, {
        kind: "edit",
        actorId: ctx.session.user.id,
        rule: { source: "import", jobId: job.id },
      });
      await recordPriceChanges(ctx.tx, ctx.venueId, batchId, priceChanges);
    }
    const result: ImportResult = {
      created: summary.create,
      updated: summary.update,
      skipped: summary.invalid,
    };
    if (!(await closeImportJob(ctx.tx, job.id, { status: "applied", result }))) {
      return fail("conflict", { message: "Bu dosya zaten işlendi." });
    }
    await audit(ctx, "content.import_applied", job.id, {
      created: { from: null, to: result.created },
      updated: { from: null, to: result.updated },
      skipped: { from: null, to: result.skipped },
    });
    return ok(result);
  },
});

export const cancelImport = venueAction({
  permission: "content.edit",
  schema: z.object({ venueId: z.uuid(), jobId: z.uuid() }),
  handler: async (input, ctx) => {
    if (!(await closeImportJob(ctx.tx, input.jobId, { status: "cancelled" }))) {
      return fail("notFound");
    }
    await audit(ctx, "content.import_cancelled", input.jobId, {});
    return ok(null);
  },
});

export const IMPORT_STATUS_LABELS: Record<string, string> = {
  pending: "Önizlemede",
  applied: "Uygulandı",
  cancelled: "İptal edildi",
};

export async function importsView(venueId: string) {
  return withVenue(venueId, (tx) => listImportJobs(tx, IMPORT_LIMITS.history));
}

export async function importJobView(venueId: string, jobId: string) {
  return withVenue(venueId, async (tx) => {
    const job = await importJobById(tx, jobId);
    if (!job) return null;
    const checks = job.status === "pending" ? await checkRows(tx, job.rows) : [];
    return { job: { ...job, rows: undefined, count: job.rows.length }, checks };
  });
}
