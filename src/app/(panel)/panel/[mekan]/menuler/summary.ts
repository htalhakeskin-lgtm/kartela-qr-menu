import type { MenuSchedule } from "@/platform/menu/schedule";

const DAY_NAMES = ["", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

/** "Hafta içi · 08:00–12:00", "Her gün · gün boyu" — a menu's window in one line (SCR-103). */
export function scheduleSummary(schedule: MenuSchedule | null): string {
  const days = schedule?.days;
  const dayText =
    !days || days.length === 7
      ? "Her gün"
      : days.join(",") === "1,2,3,4,5"
        ? "Hafta içi"
        : days.join(",") === "6,7"
          ? "Hafta sonu"
          : days.map((day) => DAY_NAMES[day]).join(", ");
  const windows = schedule?.windows ?? [];
  const timeText =
    windows.length === 0 ? "gün boyu" : windows.map((w) => `${w.start}–${w.end}`).join(", ");
  return `${dayText} · ${timeText}`;
}
