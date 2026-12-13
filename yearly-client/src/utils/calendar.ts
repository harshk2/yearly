/**
 * Calendar date helpers.
 *
 * Pure functions over ISO dates (yyyy-mm-dd) and (year, month) pairs, used
 * by the Calendar page to build month grids. Task data itself stays in
 * `src/api/tasks.ts` — this module knows nothing about tasks.
 */

export interface CalendarDay {
  /** ISO date (yyyy-mm-dd). */
  isoDate: string;
  /** Day of month, 1–31. */
  dateNumber: number;
  /** Weekday, 0=Sunday … 6=Saturday. */
  weekday: number;
  /** False for leading/trailing days from adjacent months. */
  inMonth: boolean;
}

export const WEEKDAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

export function addMonths(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

/** e.g. "December 2026" */
export function formatMonthTitle(year: number, month: number): string {
  return `${MONTH_NAMES[month]} ${year}`;
}

/** e.g. "Sunday, 13 December 2026" */
export function formatLongDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Weeks starting on Sunday covering the given month (month is 0-based),
 * padded with adjacent-month days so every row has 7 cells.
 */
export function buildMonthGrid(year: number, month: number): CalendarDay[] {
  const first = new Date(year, month, 1);
  const leadingDays = first.getDay(); // Sunday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const start = new Date(first);
  start.setDate(first.getDate() - leadingDays);

  const days: CalendarDay[] = [];
  for (let index = 0; index < cellCount; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    days.push({
      isoDate: toIsoDate(date),
      dateNumber: date.getDate(),
      weekday: date.getDay(),
      inMonth: date.getMonth() === month,
    });
  }

  return days;
}
