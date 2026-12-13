import mongoose from 'mongoose';

export const NOTE_CATEGORIES = [
  'Reflection',
  'Ideas',
  'Plans',
  'Learning',
  'Personal',
];

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      maxlength: [200, 'Note title must be at most 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: [10000, 'Note content must be at most 10000 characters'],
    },
    // Optional via the API; empty string means "uncategorised", matching
    // the frontend. When present it must be one of NOTE_CATEGORIES.
    category: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: (value) => value === '' || NOTE_CATEGORIES.includes(value),
        message: `Category must be one of: ${NOTE_CATEGORIES.join(', ')} (or empty)`,
      },
    },
  },
  { timestamps: true },
);

// Powers the most-recently-updated list and the category filter.
noteSchema.index({ updatedAt: -1 });
noteSchema.index({ category: 1 });

const Note = mongoose.model('Note', noteSchema);

export default Note;
