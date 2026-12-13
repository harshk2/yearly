import Note from '../models/Note.js';
import { asyncHandler, httpError, toHttpError } from '../utils/httpError.js';
import { serializeNote } from '../utils/serialize.js';

const EDITABLE_FIELDS = ['title', 'content', 'category'];

// GET /api/notes — most recently updated first (mirrors the frontend).
export const getNotes = asyncHandler(async (_req, res) => {
  const notes = await Note.find().sort({ updatedAt: -1 }).lean();
  res.json(notes.map(serializeNote));
});

// GET /api/notes/:id
export const getNoteById = asyncHandler(async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) throw httpError(404, 'Note not found');
    res.json(serializeNote(note));
  } catch (err) {
    throw toHttpError(err);
  }
});

// POST /api/notes
export const createNote = asyncHandler(async (req, res) => {
  try {
    const note = await Note.create(req.body ?? {});
    res.status(201).json(serializeNote(note));
  } catch (err) {
    throw toHttpError(err);
  }
});

// PUT /api/notes/:id
export const updateNote = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  try {
    const note = await Note.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!note) throw httpError(404, 'Note not found');
    res.json(serializeNote(note));
  } catch (err) {
    throw toHttpError(err);
  }
});

// DELETE /api/notes/:id
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  if (!note) throw httpError(404, 'Note not found');
  res.status(204).send();
});
