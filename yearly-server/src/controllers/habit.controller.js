import Habit, { isDateOnlyString } from '../models/Habit.js';
import { asyncHandler, httpError, toHttpError } from '../utils/httpError.js';
import { serializeHabit } from '../utils/serialize.js';

const EDITABLE_FIELDS = ['title', 'description', 'frequency', 'completions'];

const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Canonicalise completions before persisting: must be date-only ISO
 * strings (real calendar dates), de-duped and sorted oldest-first.
 * The model's pre('validate') hook does this for create-via-save, but
 * findByIdAndUpdate bypasses it — so the controller enforces it too.
 */
function normaliseCompletions(value) {
  if (value === undefined || value === null) return value;
  if (!Array.isArray(value)) {
    throw httpError(400, 'Completions must be an array of date-only ISO strings (yyyy-mm-dd)');
  }
  for (const entry of value) {
    if (typeof entry !== 'string' || !ISO_DATE_ONLY.test(entry) || !isDateOnlyString(entry)) {
      throw httpError(400, 'Completions must be date-only ISO strings (yyyy-mm-dd)');
    }
  }
  return [...new Set(value)].sort();
}

/** Daily habits ignore weekdays, mirroring the model hook. */
function normaliseFrequency(value) {
  if (value && typeof value === 'object' && value.kind === 'daily') {
    return { ...value, weekdays: [] };
  }
  return value;
}

// GET /api/habits — each habit serialised with a computed streakDays.
export const getHabits = asyncHandler(async (_req, res) => {
  const habits = await Habit.find().lean();
  res.json(habits.map(serializeHabit));
});

// GET /api/habits/:id
export const getHabitById = asyncHandler(async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) throw httpError(404, 'Habit not found');
    res.json(serializeHabit(habit));
  } catch (err) {
    throw toHttpError(err);
  }
});

// POST /api/habits
export const createHabit = asyncHandler(async (req, res) => {
  const body = { ...(req.body ?? {}) };
  if (Object.prototype.hasOwnProperty.call(body, 'completions')) {
    body.completions = normaliseCompletions(body.completions);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'frequency')) {
    body.frequency = normaliseFrequency(body.frequency);
  }

  try {
    const habit = await Habit.create(body);
    res.status(201).json(serializeHabit(habit));
  } catch (err) {
    throw toHttpError(err);
  }
});

// PUT /api/habits/:id — completions are canonicalised (validated,
// de-duped, sorted) before persisting, since findByIdAndUpdate bypasses
// the model's pre('validate') normalisation hook.
export const updateHabit = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'completions')) {
    updates.completions = normaliseCompletions(updates.completions);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'frequency')) {
    updates.frequency = normaliseFrequency(updates.frequency);
  }

  try {
    const habit = await Habit.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!habit) throw httpError(404, 'Habit not found');
    res.json(serializeHabit(habit));
  } catch (err) {
    throw toHttpError(err);
  }
});

// DELETE /api/habits/:id
export const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findByIdAndDelete(req.params.id);
  if (!habit) throw httpError(404, 'Habit not found');
  res.status(204).send();
});
