import Habit from '../models/Habit.js';
import { asyncHandler, httpError, toHttpError } from '../utils/httpError.js';
import { serializeHabit } from '../utils/serialize.js';

const EDITABLE_FIELDS = ['title', 'description', 'frequency', 'completions'];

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
  try {
    const habit = await Habit.create(req.body ?? {});
    res.status(201).json(serializeHabit(habit));
  } catch (err) {
    throw toHttpError(err);
  }
});

// PUT /api/habits/:id
export const updateHabit = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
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
