import { apiRequest, requireApiResponse } from "./client";

/**
 * Check-ins are stored as ISO dates (yyyy-mm-dd). `completions` lists the
 * days the habit was done, newest last; today's check-in is derived from
 * whether today is in that list. The current streak counts consecutive
 * scheduled days ending today (or yesterday, if today isn't done yet).
 */

export type HabitFrequencyKind = "daily" | "selected_weekdays";

export interface HabitFrequency {
  kind: HabitFrequencyKind;
  /** Weekday numbers 0=Sunday … 6=Saturday. Ignored for daily habits. */
  weekdays: number[];
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  frequency: HabitFrequency;
  /** ISO dates the habit was completed, oldest first. */
  completions: string[];
  /** Current streak, in scheduled days. */
  streakDays: number;
}

export interface HabitInput {
  title: string;
  description: string;
  frequency: HabitFrequency;
}

/** Weekday numbers 0=Sunday … 6=Saturday. */
export const WEEKDAY_NUMBERS = [0, 1, 2, 3, 4, 5, 6] as const;

export const WEEKDAY_LABELS: Record<number, string> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

/** Local yyyy-mm-dd for a date (defaults to today). */
export function toIsoDate(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIsoDate(): string {
  return toIsoDate(new Date());
}

export function isScheduledOn(frequency: HabitFrequency, isoDate: string): boolean {
  if (frequency.kind === "daily") return true;
  const weekday = new Date(`${isoDate}T00:00:00`).getDay();
  return frequency.weekdays.includes(weekday);
}

export function isCheckedInOn(habit: Habit, isoDate: string): boolean {
  return habit.completions.includes(isoDate);
}

/**
 * The 7 days ending today (oldest first) with day label, date and
 * whether the habit was completed — drives the weekly progress dots.
 */
export interface WeekDayStatus {
  isoDate: string;
  label: string;
  dateNumber: number;
  isToday: boolean;
  done: boolean;
}

export function getLast7Days(habit: Habit, today: string = todayIsoDate()): WeekDayStatus[] {
  const days: WeekDayStatus[] = [];
  const end = new Date(`${today}T00:00:00`);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(end);
    date.setDate(end.getDate() - offset);
    const isoDate = toIsoDate(date);
    days.push({
      isoDate,
      label: WEEKDAY_LABELS[date.getDay()],
      dateNumber: date.getDate(),
      isToday: isoDate === today,
      done: isCheckedInOn(habit, isoDate),
    });
  }

  return days;
}

function addDays(isoDate: string, delta: number): string {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() + delta);
  return toIsoDate(date);
}

/**
 * Current streak in scheduled days: walk backwards from today (or
 * yesterday if today isn't checked yet), counting consecutive scheduled
 * days present in `completions`.
 */
export function computeStreak(
  frequency: HabitFrequency,
  completions: string[],
  today: string = todayIsoDate(),
): number {
  const done = new Set(completions);
  let cursor = today;

  if (!done.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  let streak = 0;
  // Walk back at most a year of days so a long history can't loop forever.
  for (let steps = 0; steps < 366; steps += 1) {
    if (!isScheduledOn(frequency, cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }
    if (!done.has(cursor)) break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function withStreak(habit: Habit): Habit {
  return { ...habit, streakDays: computeStreak(habit.frequency, habit.completions) };
}

function describeFrequency(frequency: HabitFrequency): string {
  if (frequency.kind === "daily") return "Daily";
  const labels = [...frequency.weekdays]
    .sort((a, b) => a - b)
    .map((day) => WEEKDAY_LABELS[day]);
  return labels.length ? `On ${labels.join(", ")}` : "Custom days";
}

export { describeFrequency };

export async function getHabits(): Promise<Habit[]> {
  return requireApiResponse(
    await apiRequest<Habit[]>("/habits"),
    "habits",
  ).map(withStreak);
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  const habit = requireApiResponse(
    await apiRequest<Habit>("/habits", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    "habit",
  );
  return withStreak(habit);
}

export async function updateHabit(
  id: string,
  input: HabitInput,
): Promise<HabitInput & { id: string }> {
  return requireApiResponse(
    await apiRequest<Habit>(`/habits/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
    "habit",
  );
}

export async function checkInHabit(
  id: string,
  isoDate: string,
  checked: boolean,
): Promise<{ id: string; isoDate: string; checked: boolean; streakDays: number }> {
  const current = requireApiResponse(
    await apiRequest<Habit>(`/habits/${encodeURIComponent(id)}`),
    "habit",
  );
  const completions = new Set(current.completions);
  if (checked) completions.add(isoDate);
  else completions.delete(isoDate);

  const updated = requireApiResponse(
    await apiRequest<Habit>(`/habits/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({ completions: [...completions].sort() }),
    }),
    "habit",
  );
  return {
    id: updated.id,
    isoDate,
    checked,
    streakDays: computeStreak(updated.frequency, updated.completions),
  };
}

export async function deleteHabit(id: string): Promise<{ id: string }> {
  await apiRequest<void>(`/habits/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return { id };
}
