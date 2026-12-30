"use client";

import { useState } from "react";

import { formatNumber } from "@/lib/format";
import { themeCopy } from "@/platform/i18n/theme-copy";
import { beanAttributes } from "@/platform/menu/attributes";
import { T } from "@/platform/theme/base/text";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Rakım's opening (K-66). "Rakım" is altitude: the beans on the shelf stand on one mountain at the
 * height they grew, drawn as the contour lines of a map. Choosing a height names the coffee; the
 * heights come from the panel's bean data (REQ-020), so a new bean finds its own place.
 */
const COPY = {
  tr: {
    lead: "Raftaki çekirdek, yetiştiği yükseklikte.",
    unit: "metre",
    open: "Çekirdeği incele",
    list: "Çekirdekler, rakıma göre",
  },
  en: {
    lead: "The beans on our shelf, at the height they grew.",
    unit: "metres",
    open: "See the bean",
    list: "Beans by altitude",
  },
};
const TOP_M = 2500;
/** Share of the drawing's height, from its foot, for an altitude. */
const rise = (metres: number) => 8 + (Math.min(metres, TOP_M) / TOP_M) * 80;

export function RakimOpening({ venue, onOpenItem }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const beans = venue.items
    .flatMap((item) => {
      const bean = beanAttributes(item.attributes);
      return bean ? [{ item, bean, mid: (bean.altitude.min + bean.altitude.max) / 2 }] : [];
    })
    .sort((a, b) => a.mid - b.mid);
  const [chosen, setChosen] = useState<string | null>(null);
  const current = beans.find(({ item }) => item.id === chosen) ?? beans.at(-1);
  if (!current) return null;
  const at = (index: number) => ((index + 0.5) / beans.length) * 92 + 2;
  const points = [
    [0, rise(500)],
    ...beans.map(({ mid }, index) => [at(index), rise(mid)]),
    [100, rise(1300)],
  ] as [number, number][];
  /** One contour: the ridge pressed down towards sea level. */
  const contour = (share: number) =>
    points
      .map(([x, y], index) => {
        const height = 100 - y * share;
        const before = points[index - 1];
        if (!before) return `M${String(x)} ${height.toFixed(2)}`;
        const middle = ((before[0] + x) / 2).toFixed(2);
        return `C${middle} ${(100 - before[1] * share).toFixed(2)} ${middle} ${height.toFixed(2)} ${String(x)} ${height.toFixed(2)}`;
      })
      .join("");
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto max-w-[64rem] px-4 pt-6">
        <p className="text-muted-foreground">{copy.lead}</p>
        <div aria-live="polite" className="mt-2 flex flex-wrap items-end justify-between gap-x-8">
          <p className="rakim-yukselti font-semibold">
            {formatNumber(Math.round(current.mid))}
            <span className="ms-2 text-base font-normal tracking-normal text-muted-foreground">
              {copy.unit}
            </span>
          </p>
          <div className="flex flex-col pb-2 sm:items-end">
            <T text={current.item.name} page={venue.locale} className="text-xl font-semibold" />
            <span className="font-mono text-sm text-muted-foreground">{current.bean.region}</span>
            <button
              type="button"
              onClick={() => {
                onOpenItem(current.item);
              }}
              className="min-h-11 self-start text-accent underline underline-offset-4 sm:self-end"
            >
              {copy.open}
            </button>
          </div>
        </div>
      </div>
      <div role="group" aria-label={copy.list} className="rakim-kesit">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`${contour(1)}V100H0Z`} fill="var(--surface-muted)" />
          {[1, 0.86, 0.72, 0.58, 0.44, 0.3, 0.16].map((share) => (
            <path
              key={share}
              d={contour(share)}
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity={share === 1 ? 1 : 0.35}
              strokeWidth={share === 1 ? 2 : 1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {beans.map(({ item, mid }, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === current.item.id}
            onClick={() => {
              setChosen(item.id);
            }}
            className="rakim-nokta"
            style={{ left: `${String(at(index))}%`, bottom: `${String(rise(mid))}%` }}
          >
            <span className="sr-only">
              <T text={item.name} page={venue.locale} />{" "}
            </span>
            <span className="font-mono text-xs tabular-nums">
              {formatNumber(Math.round(mid))} m
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
