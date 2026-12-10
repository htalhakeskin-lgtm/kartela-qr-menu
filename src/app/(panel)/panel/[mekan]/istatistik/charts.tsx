import { formatNumber } from "@/lib/format";

/**
 * Statistics marks (D-35; SCR-116), server-rendered, no chart library (plan §15): a one-hue
 * heatmap as a real table (its cells are the table view) and thin horizontal bars with the value
 * at the tip. Text stays in text colours; only marks carry the hue (dataviz rules).
 */

/** Five steps of the panel's primary hue over the surface; 0 is the empty cell. */
export const HEAT_STEPS = [0, 22, 42, 64, 86] as const;
const heat = (step: number) =>
  step === 0
    ? "var(--surface-muted)"
    : `color-mix(in oklab, var(--primary) ${String(step)}%, var(--surface))`;

function stepOf(count: number, max: number): number {
  if (count === 0 || max === 0) return 0;
  const index = Math.min(
    HEAT_STEPS.length - 1,
    1 + Math.floor((count / max) * (HEAT_STEPS.length - 1)),
  );
  return HEAT_STEPS[index] ?? 0;
}

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export function Heatmap({
  hours,
  rows,
  max,
  caption,
}: {
  hours: number[];
  rows: { label: string; weekday: number; cells: { hour: number; count: number }[] }[];
  max: number;
  caption: string;
}) {
  return (
    <div>
      <table className="w-full table-fixed border-separate border-spacing-0.5 text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-9">
              <span className="sr-only">Gün</span>
            </th>
            {hours.map((hour) => (
              <th
                key={hour}
                scope="col"
                className="pb-1 text-center font-normal text-muted-foreground tabular-nums"
              >
                {/* every other hour labelled; the rest stay readable to screen readers */}
                <span className={hour % 2 === 0 ? "" : "sr-only"}>{String(hour)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.weekday}>
              <th scope="row" className="pe-1 text-start font-normal text-muted-foreground">
                {row.label}
              </th>
              {row.cells.map((cell) => (
                <td
                  key={cell.hour}
                  title={`${row.label} ${hourLabel(cell.hour)}: ${formatNumber(cell.count)} okutma`}
                  className="h-6 rounded-[3px] p-0 hover:outline-2 hover:outline-foreground md:h-7"
                  style={{ backgroundColor: heat(stepOf(cell.count, max)) }}
                >
                  <span className="sr-only">{formatNumber(cell.count)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div
        className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"
        aria-hidden="true"
      >
        <span>Az</span>
        {HEAT_STEPS.map((step) => (
          <span
            key={step}
            className="size-3.5 rounded-[3px]"
            style={{ backgroundColor: heat(step) }}
          />
        ))}
        <span>Çok</span>
        <span className="ms-2">En yoğun saat: {formatNumber(max)} okutma</span>
      </div>
    </div>
  );
}

export type BarRow = {
  key: string;
  label: string;
  detail?: string | null;
  count: number;
  value?: string;
};

/** One series: no legend; the value sits at the bar's tip; zero rows say so in words. */
export function BarList({
  rows,
  empty,
  zeroLabel,
}: {
  rows: BarRow[];
  empty: string;
  /** Shown instead of a bar for a zero row ("Hiç okutulmadı"). */
  zeroLabel?: string;
}) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  const max = Math.max(...rows.map((row) => row.count));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 break-words">
              {row.label}
              {row.detail ? <span className="text-muted-foreground"> · {row.detail}</span> : null}
            </span>
            <span className="shrink-0 font-medium tabular-nums">
              {row.count === 0 && zeroLabel ? (
                <span className="font-normal text-muted-foreground">{zeroLabel}</span>
              ) : (
                (row.value ?? formatNumber(row.count))
              )}
            </span>
          </div>
          {row.count > 0 ? (
            <div
              className="mt-1 h-2 rounded-e-[4px] bg-primary"
              style={{ width: `${String(Math.max(1, (row.count / max) * 100))}%` }}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
