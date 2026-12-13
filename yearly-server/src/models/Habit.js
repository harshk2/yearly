import mongoose from 'mongoose';

export const HABIT_FREQUENCY_KINDS = ['daily', 'selected_weekdays'];

const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function isDateOnlyString(value) {
  if (typeof value !== 'string' || !ISO_DATE_ONLY.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  // Reject impossible dates like 2026-02-31 that Date would roll over.
  const [year, month, day] = value.split('-').map(Number);
  return (
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day
  );
}

const habitFrequencySchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: {
        values: HABIT_FREQUENCY_KINDS,
        message: `Frequency kind must be one of: ${HABIT_FREQUENCY_KINDS.join(', ')}`,
      },
      default: 'daily',
      required: true,
    },
    // Weekday numbers 0=Sunday … 6=Saturday. Only used when kind is
    // "selected_weekdays"; ignored (kept empty) for daily habits.
    weekdays: {
      type: [Number],
      default: [],
      validate: {
        validator: (values) =>
          Array.isArray(values) &&
          values.every((day) => Number.isInteger(day) && day >= 0 && day <= 6),
        message: 'Weekdays must be integers between 0 (Sunday) and 6 (Saturday)',
      },
    },
  },
  { _id: false },
);

const habitSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Habit title is required'],
      trim: true,
      maxlength: [200, 'Habit title must be at most 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Habit description must be at most 2000 characters'],
    },
    frequency: {
      type: habitFrequencySchema,
      required: [true, 'Habit frequency is required'],
      default: () => ({ kind: 'daily', weekdays: [] }),
    },
    // Check-in days as date-only ISO strings (yyyy-mm-dd), oldest first —
    // matches the frontend contract exactly; no timezone shifting.
    completions: {
      type: [String],
      default: [],
      validate: {
        validator: (values) =>
          Array.isArray(values) && values.every(isDateOnlyString),
        message: 'Completions must be date-only ISO strings (yyyy-mm-dd)',
      },
    },
  },
  { timestamps: true },
);

// A selected-weekdays habit must name at least one day (frontend rule).
habitSchema.path('frequency.weekdays').validate(function weekdaysRequired() {
  if (!this.frequency || this.frequency.kind === 'daily') return true;
  return Array.isArray(this.frequency.weekdays) && this.frequency.weekdays.length > 0;
}, 'Please pick at least one day for this habit.');

// De-dupe + sort completions whenever the habit is validated/saved.
// Runs on validate so invalid data is rejected before anything persists,
// and again the array is kept tidy on every save.
habitSchema.pre('validate', function normaliseCompletions() {
  if (Array.isArray(this.completions)) {
    this.completions = [...new Set(this.completions)].sort();
  }
  if (this.frequency && this.frequency.kind === 'daily') {
    this.frequency.weekdays = [];
  }
});

// Lookups by scheduled weekday (e.g. "habits due today").
habitSchema.index({ 'frequency.kind': 1, 'frequency.weekdays': 1 });

const Habit = mongoose.model('Habit', habitSchema);

export default Habit;
export { isDateOnlyString };
