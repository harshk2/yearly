/**
 * Habits data contract.
 *
 * Components only depend on these types and the functions below, so the
 * sample data here can be swapped for real MongoDB-backed API calls
 * (e.g. `api.get("/habits")`, check-in via `POST /habits/:id/check-ins`)
 * without touching the page markup. The shape mirrors the planned MongoDB
 * `habits` collection (userId added server-side).
 *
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

/** Placeholder API — replace the bodies with real fetches when the API exists. */
export async function getHabits(): Promise<Habit[]> {
  return SAMPLE_HABITS.map((habit) => withStreak({ ...habit, completions: [...habit.completions] }));
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  return {
    id: `habit-${Date.now()}`,
    title: input.title,
    description: input.description,
    frequency: { kind: input.frequency.kind, weekdays: [...input.frequency.weekdays] },
    completions: [],
    streakDays: 0,
  };
}

export async function updateHabit(
  id: string,
  input: HabitInput,
): Promise<HabitInput & { id: string }> {
  return {
    id,
    title: input.title,
    description: input.description,
    frequency: { kind: input.frequency.kind, weekdays: [...input.frequency.weekdays] },
  };
}

export async function checkInHabit(
  id: string,
  isoDate: string,
  checked: boolean,
): Promise<{ id: string; isoDate: string; checked: boolean; streakDays: number }> {
  return { id, isoDate, checked, streakDays: 0 };
}

export async function deleteHabit(id: string): Promise<{ id: string }> {
  return { id };
}

function isoDaysAgo(daysAgo: number, today: string = todayIsoDate()): string {
  return addDays(today, -daysAgo);
}

function recentCompletions(
  scheduled: (isoDate: string) => boolean,
  missedOffsets: number[] = [],
  today: string = todayIsoDate(),
): string[] {
  const missed = new Set(missedOffsets);
  const days: string[] = [];
  for (let offset = 0; offset < 30; offset += 1) {
    const isoDate = isoDaysAgo(offset, today);
    if (scheduled(isoDate) && !missed.has(offset)) days.push(isoDate);
  }
  return days.reverse();
}

const SAMPLE_HABITS: Habit[] = [
  {
    id: "habit-read",
    title: "Read before bed",
    description: "Twenty pages of whatever is on the nightstand.",
    frequency: { kind: "daily", weekdays: [] },
    completions: recentCompletions(() => true, [3]),
    streakDays: 0,
  },
  {
    id: "habit-move",
    title: "Move for 20 minutes",
    description: "A walk, stretch, or gentle workout — movement counts.",
    frequency: { kind: "daily", weekdays: [] },
    completions: recentCompletions(() => true, [1, 4]),
    streakDays: 0,
  },
  {
    id: "habit-piano",
    title: "Piano practice",
    description: "Scales and the current piece, slowly.",
    frequency: { kind: "selected_weekdays", weekdays: [1, 3, 5] },
    completions: recentCompletions(
      (isoDate) => [1, 3, 5].includes(new Date(`${isoDate}T00:00:00`).getDay()),
      [],
    ),
    streakDays: 0,
  },
  {
    id: "habit-no-sugar",
    title: "No added sugar",
    description: "Tea and coffee stay unsweetened.",
    frequency: { kind: "daily", weekdays: [] },
    completions: recentCompletions(() => true, []),
    streakDays: 0,
  },
];
