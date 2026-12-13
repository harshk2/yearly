import Task from '../models/Task.js';
import { asyncHandler, httpError, toHttpError } from '../utils/httpError.js';
import { serializeTask } from '../utils/serialize.js';

const EDITABLE_FIELDS = ['title', 'description', 'dueDate', 'priority', 'category', 'completed'];

// GET /api/tasks — earliest due first, completed sink within a day
// (mirrors the frontend sort in src/api/tasks.ts).
export const getTasks = asyncHandler(async (_req, res) => {
  const tasks = await Task.find().lean();
  tasks.sort((a, b) => {
    const dateCmp = new Date(a.dueDate) - new Date(b.dueDate);
    if (dateCmp !== 0) return dateCmp;
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.title.localeCompare(b.title);
  });
  res.json(tasks.map(serializeTask));
});

// GET /api/tasks/:id
export const getTaskById = asyncHandler(async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw httpError(404, 'Task not found');
    res.json(serializeTask(task));
  } catch (err) {
    throw toHttpError(err);
  }
});

// POST /api/tasks
export const createTask = asyncHandler(async (req, res) => {
  try {
    const task = await Task.create(req.body ?? {});
    res.status(201).json(serializeTask(task));
  } catch (err) {
    throw toHttpError(err);
  }
});

// PUT /api/tasks/:id
export const updateTask = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) throw httpError(404, 'Task not found');
    res.json(serializeTask(task));
  } catch (err) {
    throw toHttpError(err);
  }
});

// DELETE /api/tasks/:id
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw httpError(404, 'Task not found');
  res.status(204).send();
});
