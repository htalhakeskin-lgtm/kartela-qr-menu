"use client";

import { useState } from "react";

import { formatMoney } from "@/lib/format";
import {
  choosePrice,
  type ConfigProblem,
  evaluate,
  initialSelection,
  type OptionState,
  type Selection,
  toggle,
} from "@/platform/menu/configurator";
import type { MenuPrice } from "@/platform/menu/types";
import type { SimulatedItem } from "@/server/panel/options";

/**
 * Rule simulation (D-26): the visitor's configurator on a product that has this group, with the
 * same engine (BR-SCN-001…003) — what is chosen by default, what gets blocked and why, the total.
 * Nothing is saved; it shows the rules as they are stored (save first to try a change).
 */
function blockedText(state: OptionState, names: Map<string, string>): string | null {
  const blocked = state.blocked;
  if (!blocked) return null;
  if (blocked.reason === "unavailable") return "tükendi";
  if (blocked.reason === "group_full") return `en çok ${String(blocked.max)}`;
  return blocked.message?.tr ?? `${names.get(blocked.by) ?? "başka seçim"} ile seçilemez`;
}

function problemText(
  problem: ConfigProblem,
  names: Map<string, string>,
  groups: Map<string, string>,
): string {
  switch (problem.code) {
    case "too_few":
      return `${groups.get(problem.groupId) ?? "Grup"}: en az ${String(problem.min)} seçim gerekli.`;
    case "too_many":
      return `${groups.get(problem.groupId) ?? "Grup"}: en çok ${String(problem.max)} seçim.`;
    case "conflict":
      return (
        problem.message?.tr ??
        `${names.get(problem.optionId) ?? ""} ile ${names.get(problem.otherId) ?? ""} birlikte seçilemez.`
      );
    case "requires": {
      const target = problem.rule.targetOptionId
        ? names.get(problem.rule.targetOptionId)
        : groups.get(problem.rule.targetGroupId ?? "");
      return (
        problem.rule.message?.tr ??
        `${names.get(problem.optionId) ?? ""} için ${target ?? "başka bir seçim"} de gerekli.`
      );
    }
    case "unavailable":
      return `${names.get(problem.optionId) ?? "Bir seçenek"} tükendi.`;
  }
}

function Configurator({
  item,
  priceName,
}: {
  item: SimulatedItem;
  priceName: (price: MenuPrice) => string;
}) {
  const [selection, setSelection] = useState<Selection>(() => initialSelection(item));
  const evaluation = evaluate(item, selection);
  const names = new Map(
    item.optionGroups.flatMap((group) => group.options.map((o) => [o.id, o.name.tr] as const)),
  );
  const groups = new Map(item.optionGroups.map((group) => [group.id, group.name.tr]));

  return (
    <div className="flex flex-col gap-4">
      {item.prices.length > 1 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">Fiyat satırı</legend>
          <div className="flex flex-wrap gap-2">
            {item.prices.map((price) => (
              <label key={price.id} className="flex min-h-11 items-center gap-2 pr-2 text-sm">
                <input
                  type="radio"
                  name={`fiyat-${item.id}`}
                  checked={evaluation.price.id === price.id}
                  onChange={() => {
                    setSelection(choosePrice(item, selection, price.id));
                  }}
                  className="size-5 accent-primary"
                />
                {priceName(price)} · {formatMoney(price.amountMinor)}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {evaluation.groups.map(({ group, options }) => (
        <fieldset key={group.id} className="flex flex-col gap-1">
          <legend className="text-sm font-medium">
            {group.name.tr}{" "}
            <span className="font-normal text-muted-foreground">
              {group.min > 0 ? `zorunlu, en az ${String(group.min)}` : "isteğe bağlı"} · en çok{" "}
              {String(group.max)}
            </span>
          </legend>
          <ul className="flex flex-col">
            {options.map((state) => {
              const reason = blockedText(state, names);
              return (
                <li key={state.option.id}>
                  <label className="flex min-h-11 items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={state.selected}
                      disabled={
                        Boolean(state.blocked) &&
                        !(group.max === 1 && state.blocked?.reason === "group_full")
                      }
                      onChange={() => {
                        setSelection(toggle(item, selection, state.option.id));
                      }}
                      className="size-5 accent-primary"
                    />
                    <span className={state.blocked ? "text-muted-foreground" : undefined}>
                      {state.option.name.tr}
                      {state.option.priceDeltaMinor !== 0
                        ? ` (${state.option.priceDeltaMinor > 0 ? "+" : "−"}${formatMoney(Math.abs(state.option.priceDeltaMinor))})`
                        : ""}
                    </span>
                    {reason ? (
                      <span className="text-xs text-muted-foreground">· {reason}</span>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}

      <div className="rounded-md bg-surface-muted px-3 py-3 text-sm" aria-live="polite">
        <p className="font-medium">
          Toplam {formatMoney(evaluation.totalMinor)} ·{" "}
          {evaluation.complete ? "Seçtiklerime eklenebilir" : "eklenemez"}
        </p>
        {evaluation.problems.length > 0 ? (
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {evaluation.problems.map((problem, n) => (
              <li key={n}>{problemText(problem, names, groups)}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export function RuleSimulator({
  items,
  unitNames,
}: {
  items: SimulatedItem[];
  unitNames: Record<string, string>;
}) {
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const item = items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return (
      <p className="text-sm text-muted-foreground">
        Benzetim için grubu en az bir ürüne bağlayıp kaydedin.
      </p>
    );
  }
  const priceName = (price: MenuPrice) => price.label?.tr ?? unitNames[price.unit] ?? price.unit;
  return (
    <div className="flex flex-col gap-4">
      {items.length > 1 ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="benzetim-urun" className="text-sm font-medium">
            Ürün
          </label>
          <select
            id="benzetim-urun"
            value={itemId}
            onChange={(event) => {
              setItemId(event.target.value);
            }}
            className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base sm:max-w-sm"
          >
            {items.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <Configurator key={item.id} item={item} priceName={priceName} />
    </div>
  );
}
