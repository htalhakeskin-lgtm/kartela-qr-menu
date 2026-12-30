import { type IsoWeekday, localTime, parseClock, previousWeekday } from "../../menu/clock";
import type { OpeningHours } from "../../menu/types";

/**
 * Is the business open now, and when does that change? (K-68, the home page's status line.) A
 * window may close after midnight (18:00–02:00): the small hours belong to the day before.
 */
export type OpenState =
  | { open: true; until: string }
  | { open: false; opensAt: string; weekday: IsoWeekday; today: boolean };

const next = (day: IsoWeekday): IsoWeekday => (day === 7 ? 1 : day + 1) as IsoWeekday;

export function openState(hours: OpeningHours, now: Date, timeZone: string): OpenState | null {
  const { weekday, minutes } = localTime(now, timeZone);
  const span = (window: { open: string; close: string }) => {
    const from = parseClock(window.open);
    const to = parseClock(window.close);
    return { from, to: to <= from ? to + 1440 : to };
  };
  for (const window of hours[previousWeekday(weekday)] ?? []) {
    if (minutes + 1440 < span(window).to) return { open: true, until: window.close };
  }
  const today = [...(hours[weekday] ?? [])].sort((a, b) => a.open.localeCompare(b.open, "tr-TR"));
  for (const window of today) {
    const { from, to } = span(window);
    if (minutes >= from && minutes < to) return { open: true, until: window.close };
    if (minutes < from) return { open: false, opensAt: window.open, weekday, today: true };
  }
  let day = next(weekday);
  for (let step = 0; step < 7; step++, day = next(day)) {
    const first = hours[day]?.[0];
    if (first) return { open: false, opensAt: first.open, weekday: day, today: false };
  }
  return null;
}

/** Weekdays with the same hours as one line: [{ from: 2, to: 7, text: "12:00–22:00" }]. */
export function hourRows(
  hours: OpeningHours,
): { from: IsoWeekday; to: IsoWeekday; text: string | null }[] {
  const rows: { from: IsoWeekday; to: IsoWeekday; text: string | null }[] = [];
  for (const day of [1, 2, 3, 4, 5, 6, 7] as const) {
    const windows = hours[day] ?? [];
    const text =
      windows.length > 0
        ? windows.map((window) => `${window.open}–${window.close}`).join(", ")
        : null;
    const last = rows.at(-1);
    if (last?.text === text) last.to = day;
    else rows.push({ from: day, to: day, text });
  }
  return rows;
}
