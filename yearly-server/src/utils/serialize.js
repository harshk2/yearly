/**
 * Serialisers that map Mongoose documents to the exact JSON shapes the
 * frontend contracts in yearly-client/src/api/*.ts expect:
 *  - `_id` becomes `id`
 *  - Goal.targetDate / Task.dueDate (Date at UTC midnight) become
 *    date-only ISO strings (yyyy-mm-dd)
 *  - Habit gains a computed `streakDays` (the frontend sends it back on
 *    every habit; it is never stored)
 */

function toDateOnly(value) {
  if (value == null) return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function toPlain(doc) {
  return typeof doc?.toObject === 'function' ? doc.toObject() : { ...doc };
}

// Defence in depth: never let a response disagree with progress, even if
// a legacy document was stored with a stale status. The update controller
// persists the derived status; this keeps reads consistent regardless.
export function deriveGoalStatus(progress) {
  if (progress >= 100) return 'completed';
  if (progress > 0) return 'in_progress';
  return 'not_started';
}

export function serializeGoal(doc) {
  const goal = toPlain(doc);
  return {
    id: String(goal._id),
    title: goal.title,
    description: goal.description ?? '',
    category: goal.category,
    targetDate: toDateOnly(goal.targetDate),
    status: deriveGoalStatus(goal.progress ?? 0),
    progress: goal.progress,
    createdAt: goal.createdAt,
    updatedAt: goal.updatedAt,
  };
}

export function serializeTask(doc) {
  const task = toPlain(doc);
  return {
    id: String(task._id),
    title: task.title,
    description: task.description ?? '',
    dueDate: toDateOnly(task.dueDate),
    priority: task.priority,
    category: task.category,
    completed: task.completed,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function serializeHabit(doc) {
  const habit = toPlain(doc);
  return {
    id: String(habit._id),
    title: habit.title,
    description: habit.description ?? '',
    frequency: {
      kind: habit.frequency?.kind ?? 'daily',
      weekdays: habit.frequency?.weekdays ?? [],
    },
    completions: habit.completions ?? [],
    streakDays: computeStreak(
      habit.frequency ?? { kind: 'daily', weekdays: [] },
      habit.completions ?? [],
    ),
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
  };
}

export function serializeNote(doc) {
  const note = toPlain(doc);
  return {
    id: String(note._id),
    title: note.title,
    content: note.content,
    category: note.category ?? '',
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

// --- Habit streak -----------------------------------------------------------
// Mirrors computeStreak in yearly-client/src/api/habits.ts: consecutive
// scheduled days ending today (or yesterday if today isn't checked yet).

function addDays(isoDate, delta) {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() + delta);
  return toDateOnly(date);
}

function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function isScheduledOn(frequency, isoDate) {
  if (!frequency || frequency.kind === 'daily') return true;
  const weekday = new Date(`${isoDate}T00:00:00`).getDay();
  return (frequency.weekdays ?? []).includes(weekday);
}

export function computeStreak(frequency, completions, today = todayIsoDate()) {
  const done = new Set(completions ?? []);
  let cursor = today;

  if (!done.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  let streak = 0;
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
