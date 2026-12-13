import Goal from '../models/Goal.js';
import { asyncHandler, httpError, toHttpError } from '../utils/httpError.js';
import { serializeGoal } from '../utils/serialize.js';

const EDITABLE_FIELDS = ['title', 'description', 'category', 'targetDate', 'progress'];

// GET /api/goals — all goals, newest target date first is not implied;
// returned oldest-created first (insertion order). Status filters and
// sorting can be added per-resource in later steps.
export const getGoals = asyncHandler(async (_req, res) => {
  const goals = await Goal.find().lean();
  res.json(goals.map(serializeGoal));
});

// GET /api/goals/:id
export const getGoalById = asyncHandler(async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) throw httpError(404, 'Goal not found');
    res.json(serializeGoal(goal));
  } catch (err) {
    throw toHttpError(err);
  }
});

// POST /api/goals
export const createGoal = asyncHandler(async (req, res) => {
  try {
    const goal = await Goal.create(req.body ?? {});
    res.status(201).json(serializeGoal(goal));
  } catch (err) {
    throw toHttpError(err);
  }
});

// PUT /api/goals/:id — partial or full update of editable fields.
export const updateGoal = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  try {
    const goal = await Goal.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!goal) throw httpError(404, 'Goal not found');
    res.json(serializeGoal(goal));
  } catch (err) {
    throw toHttpError(err);
  }
});

// DELETE /api/goals/:id
export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findByIdAndDelete(req.params.id);
  if (!goal) throw httpError(404, 'Goal not found');
  res.status(204).send();
});
