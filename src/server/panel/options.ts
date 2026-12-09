import "server-only";

import { z } from "zod";

import { parseMoney } from "@/lib/money";
import { fail, type FieldErrors, ok } from "@/lib/result";
import { slugify } from "@/lib/text";
import type { Translated } from "@/platform/i18n/fallback";
import type { Configurable } from "@/platform/menu/configurator";
import type { MenuPrice } from "@/platform/menu/types";
import { ALLERGENS, DIETS } from "@/platform/menu/vocabulary";
import { venueAction, type VenueContext } from "@/server/action";
import {
  deleteOptionGroup,
  type GroupValues,
  insertOptionGroup,
  itemChoices,
  knownGroupIds,
  knownItemIds,
  knownOptionIds,
  listOptionGroups,
  loadVenueMenu,
  optionGroupDetail,
  optionGroupKeyTaken,
  optionTargets,
  type OptionValues,
  recordAudit,
  replaceGroupOptions,
  replaceGroupRules,
  type RuleValues,
  setGroupItems,
  updateOptionGroup,
  withVenue,
} from "@/server/db/tenant";
import { hashIp } from "@/server/request";

import { translatedField } from "./form-text";

/**
 * SCR-107 (D-26; REQ-024, REQ-007, BR-SCN-001…003): option groups with their limits and options,
 * the products they are on, the venue-wide compatibility rules about their options, and a
 * simulation of the visitor's configurator on any of those products.
 */
export const MAX_OPTIONS = 30;
export const MAX_RULES = 20;
export const LIMIT_MAX = 20;

export async function optionsView(venueId: string) {
  return withVenue(venueId, (tx) => listOptionGroups(tx));
}

export type SimulatedItem = Configurable<MenuPrice> & { id: string; name: string };

export async function optionGroupView(venueId: string, groupId: string | null) {
  return withVenue(venueId, async (tx) => {
    const detail = groupId ? await optionGroupDetail(tx, groupId) : null;
    const products = await itemChoices(tx);
    const targets = await optionTargets(tx);
    let simulated: SimulatedItem[] = [];
    if (detail) {
      const menu = await loadVenueMenu(tx, venueId, { includeDrafts: true });
      simulated = menu.items
        .filter((item) => item.optionGroups.some((group) => group.id === detail.group.id))
        .map((item) => ({
          id: item.id,
          name: item.name.tr,
          prices: item.prices,
          optionGroups: item.optionGroups,
          optionRules: item.optionRules,
          allergens: item.allergens,
          diets: item.diets,
        }));
    }
    return { detail, products, targets, simulated };
  });
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : typeof value === "string" && value
      ? [value]
      : [];
const uuid = z.uuid();
const isId = (value: string) => uuid.safeParse(value).success;

function rowCount(fields: Record<string, unknown>, name: string, max: number): number {
  const n = Number.parseInt(text(fields[name]), 10);
  return Number.isInteger(n) ? Math.min(Math.max(n, 0), max) : 0;
}

function limit(fields: Record<string, unknown>, name: string, errors: FieldErrors, min: number) {
  const raw = text(fields[name]);
  const n = /^\d{1,2}$/.test(raw) ? Number.parseInt(raw, 10) : Number.NaN;
  if (!Number.isInteger(n) || n < min || n > LIMIT_MAX) {
    errors[name] = [`${String(min)} ile ${String(LIMIT_MAX)} arasında bir sayı girin.`];
    return min;
  }
  return n;
}

export type ParsedGroup = {
  group: GroupValues;
  /** Option rows with a Turkish name only; translations are kept by the handler (D-29 adds them). */
  options: (Omit<OptionValues, "name" | "key"> & { nameTr: string })[];
  itemIds: string[];
  rules: RuleValues[];
};

/**
 * The form into values. An option row with an empty name is left out (an existing one is
 * deleted). Rules only refer to options that already exist (a new option gets its rules after
 * the first save).
 */
export function parseGroupForm(fields: Record<string, unknown>): {
  values: ParsedGroup | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const name = translatedField(fields, "ad", errors, { required: true, max: 60 });
  const minSelect = limit(fields, "enAz", errors, 0);
  const maxSelect = limit(fields, "enCok", errors, 1);
  if (!errors.enAz && !errors.enCok && minSelect > maxSelect) {
    errors.enAz = ["En az, en çoktan büyük olamaz."];
  }

  const optionRows: ParsedGroup["options"] = [];
  const seen = new Set<string>();
  for (let row = 0; row < rowCount(fields, "secenekSatir", MAX_OPTIONS); row += 1) {
    const p = `secenek${String(row)}`;
    const nameTr = text(fields[`${p}Ad`]);
    if (!nameTr) continue;
    if (nameTr.length > 60) {
      errors[`${p}Ad`] = ["En çok 60 karakter."];
      continue;
    }
    const folded = nameTr.toLocaleLowerCase("tr-TR");
    if (seen.has(folded)) {
      errors[`${p}Ad`] = ["Bu adda bir seçenek zaten var."];
      continue;
    }
    seen.add(folded);
    const deltaText = text(fields[`${p}Fark`]);
    const delta = deltaText ? parseMoney(deltaText, { allowNegative: true }) : 0;
    if (delta === null || Math.abs(delta) > 1_000_000) {
      errors[`${p}Fark`] = ["Tutarı 15 ya da -10,50 gibi yazın."];
      continue;
    }
    const id = text(fields[`${p}Id`]);
    optionRows.push({
      id: isId(id) ? id : null,
      nameTr,
      priceDeltaMinor: delta,
      allergens: list(fields[`${p}Alerjen`]).filter((value) =>
        (ALLERGENS as readonly string[]).includes(value),
      ),
      dietsRemoved: list(fields[`${p}Diyet`]).filter((value) =>
        (DIETS as readonly string[]).includes(value),
      ),
      isDefault: text(fields[`${p}Varsayilan`]) === "on",
      available: text(fields[`${p}Tukendi`]) !== "on",
    });
  }
  const defaults = optionRows.filter((row) => row.isDefault).length;
  if (!errors.enCok && defaults > maxSelect) {
    errors.enCok = [`Varsayılan seçenek sayısı (${String(defaults)}) en çoktan fazla olamaz.`];
  }
  const choosable = optionRows.filter((row) => row.available).length;
  if (!errors.enAz && minSelect > 0 && choosable < minSelect) {
    errors.enAz = [
      `Zorunlu grupta en az ${String(minSelect)} seçilebilir seçenek olmalı; şu an ${String(choosable)}.`,
    ];
  }

  const ruleRows: RuleValues[] = [];
  for (let row = 0; row < rowCount(fields, "kuralSatir", MAX_RULES); row += 1) {
    const p = `kural${String(row)}`;
    const when = text(fields[`${p}Ne`]);
    const target = text(fields[`${p}Hedef`]);
    const message = text(fields[`${p}Mesaj`]);
    if (!when && !target) continue;
    if (!isId(when)) {
      errors[`${p}Ne`] = ["Kuralın hangi seçenekle başladığını seçin."];
      continue;
    }
    const [kind, targetId = ""] = target.split(":");
    if ((kind !== "o" && kind !== "g") || !isId(targetId)) {
      errors[`${p}Hedef`] = ["Hedef seçeneği ya da grubu seçin."];
      continue;
    }
    if (kind === "o" && targetId === when) {
      errors[`${p}Hedef`] = ["Bir seçenek kendisiyle kural kuramaz."];
      continue;
    }
    if (message.length > 120) {
      errors[`${p}Mesaj`] = ["En çok 120 karakter."];
      continue;
    }
    ruleRows.push({
      whenOptionId: when,
      effect: text(fields[`${p}Etki`]) === "requires" ? "requires" : "excludes",
      targetOptionId: kind === "o" ? targetId : null,
      targetGroupId: kind === "g" ? targetId : null,
      message: message ? { tr: message } : null,
    });
  }

  const itemIds = [...new Set(list(fields.urun).filter(isId))];
  if (!name || Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      group: { name, minSelect, maxSelect },
      options: optionRows,
      itemIds,
      rules: ruleRows,
    },
    errors,
  };
}

const write = { permission: "content.edit" as const, refresh: ["menu"] as const };

function audit(
  ctx: VenueContext,
  action: string,
  entityId: string,
  changes: Record<string, { from: unknown; to: unknown }>,
) {
  return recordAudit(ctx.tx, {
    venueId: ctx.venueId,
    actorId: ctx.session.user.id,
    action,
    entity: "option_group",
    entityId,
    changes,
    ipHash: hashIp(ctx.ip),
  });
}

/** Writes options, products and rules; ids from the form are checked against the venue. */
async function writeGroup(
  ctx: VenueContext,
  groupId: string,
  values: ParsedGroup,
  before: Map<string, { key: string; name: Translated }>,
): Promise<{ options: number; items: number; rules: number }> {
  const keys = new Set<string>();
  const rows: OptionValues[] = [];
  for (const row of values.options) {
    const old = row.id ? before.get(row.id) : undefined;
    const id = old ? row.id : null; // an id from another group or venue becomes a new option
    let key = old?.key ?? (slugify(row.nameTr) || "secenek");
    for (let n = 2; keys.has(key); n += 1) key = `${old?.key ?? slugify(row.nameTr)}-${String(n)}`;
    keys.add(key);
    rows.push({
      ...row,
      id,
      key,
      name: old ? { ...old.name, tr: row.nameTr } : { tr: row.nameTr },
    });
  }
  await replaceGroupOptions(ctx.tx, ctx.venueId, groupId, rows);

  const products = await knownItemIds(ctx.tx, values.itemIds);
  const itemIds = values.itemIds.filter((id) => products.has(id));
  await setGroupItems(ctx.tx, ctx.venueId, groupId, itemIds);

  // A rule starts from an option kept in this group; targets must be the venue's.
  const kept = new Set(rows.flatMap((row) => (row.id ? [row.id] : [])));
  const targetOptions = await knownOptionIds(
    ctx.tx,
    values.rules.flatMap((rule) => (rule.targetOptionId ? [rule.targetOptionId] : [])),
  );
  const targetGroups = await knownGroupIds(
    ctx.tx,
    values.rules.flatMap((rule) => (rule.targetGroupId ? [rule.targetGroupId] : [])),
  );
  const removed = new Set([...before.keys()].filter((id) => !kept.has(id)));
  const rules = values.rules.filter(
    (rule) =>
      kept.has(rule.whenOptionId) &&
      (rule.targetOptionId
        ? targetOptions.has(rule.targetOptionId) && !removed.has(rule.targetOptionId)
        : targetGroups.has(rule.targetGroupId ?? "")),
  );
  await replaceGroupRules(ctx.tx, ctx.venueId, groupId, rules);
  return { options: rows.length, items: itemIds.length, rules: rules.length };
}

export const createOptionGroup = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const { values, errors } = parseGroupForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    const base = slugify(values.group.name.tr) || "grup";
    let key = base;
    for (let n = 2; await optionGroupKeyTaken(ctx.tx, key); n += 1) key = `${base}-${String(n)}`;
    const id = await insertOptionGroup(ctx.tx, ctx.venueId, key, values.group);
    const counts = await writeGroup(ctx, id, { ...values, rules: [] }, new Map());
    await audit(ctx, "content.option_group_created", id, {
      name: { from: null, to: values.group.name.tr },
      options: { from: null, to: counts.options },
    });
    return ok({ id });
  },
});

export const saveOptionGroup = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), groupId: z.uuid() }).loose(),
  handler: async (input, ctx) => {
    const detail = await optionGroupDetail(ctx.tx, input.groupId);
    if (!detail) return fail("notFound");
    const { values, errors } = parseGroupForm(input);
    if (!values) return fail("validation", { fieldErrors: errors });
    await updateOptionGroup(ctx.tx, input.groupId, values.group);
    const before = new Map(detail.options.map((option) => [option.id, option]));
    const counts = await writeGroup(ctx, input.groupId, values, before);
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    if (detail.group.name.tr !== values.group.name.tr) {
      changes.name = { from: detail.group.name.tr, to: values.group.name.tr };
    }
    if (detail.group.minSelect !== values.group.minSelect) {
      changes.minSelect = { from: detail.group.minSelect, to: values.group.minSelect };
    }
    if (detail.group.maxSelect !== values.group.maxSelect) {
      changes.maxSelect = { from: detail.group.maxSelect, to: values.group.maxSelect };
    }
    if (detail.options.length !== counts.options) {
      changes.options = { from: detail.options.length, to: counts.options };
    }
    if (detail.itemIds.length !== counts.items) {
      changes.items = { from: detail.itemIds.length, to: counts.items };
    }
    if (detail.rules.length !== counts.rules) {
      changes.rules = { from: detail.rules.length, to: counts.rules };
    }
    await audit(ctx, "content.option_group_updated", input.groupId, changes);
    return ok(null);
  },
});

export const removeOptionGroup = venueAction({
  ...write,
  schema: z.object({ venueId: z.uuid(), groupId: z.uuid() }),
  handler: async ({ groupId }, ctx) => {
    const detail = await optionGroupDetail(ctx.tx, groupId);
    if (!detail) return fail("notFound");
    await deleteOptionGroup(ctx.tx, groupId);
    await audit(ctx, "content.option_group_deleted", groupId, {
      name: { from: detail.group.name.tr, to: null },
    });
    return ok(null);
  },
});
