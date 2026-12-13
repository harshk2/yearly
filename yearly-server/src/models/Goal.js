import mongoose from 'mongoose';

export const GOAL_CATEGORIES = [
  'Health',
  'Learning',
  'Career',
  'Finance',
  'Personal',
  'Travel',
];

export const GOAL_STATUSES = ['not_started', 'in_progress', 'completed'];

const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_ONLY.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

export function deriveStatus(progress) {
  if (progress >= 100) return 'completed';
  if (progress > 0) return 'in_progress';
  return 'not_started';
}

const goalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [200, 'Goal title must be at most 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Goal description must be at most 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Goal category is required'],
      enum: {
        values: GOAL_CATEGORIES,
        message: `Category must be one of: ${GOAL_CATEGORIES.join(', ')}`,
      },
    },
    // Mirrors the frontend contract (yyyy-mm-dd). Stored as a Date at UTC
    // midnight; the API layer serialises it back to a date-only string.
    targetDate: {
      type: Date,
      required: [true, 'Goal target date is required'],
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'Target date must be a valid date',
      },
    },
    progress: {
      type: Number,
      default: 0,
      min: [0, 'Progress must be at least 0'],
      max: [100, 'Progress must be at most 100'],
    },
    status: {
      type: String,
      enum: {
        values: GOAL_STATUSES,
        message: `Status must be one of: ${GOAL_STATUSES.join(', ')}`,
      },
      default: 'not_started',
    },
  },
  { timestamps: true },
);

// Keep status in sync with progress, exactly as the frontend does.
// Derived on every save whenever the document is new or progress changed,
// so create-via-save can never persist an inconsistent status.
// NOTE: findByIdAndUpdate bypasses this hook; the update controller
// derives status explicitly (see goal.controller.js).
goalSchema.pre('save', function keepStatusInSync() {
  if (this.isNew || this.isModified('progress')) {
    this.status = deriveStatus(this.progress ?? 0);
  }
});

// Useful for "In Progress" / "Completed" filters and sorted lists.
goalSchema.index({ status: 1, targetDate: 1 });
goalSchema.index({ category: 1 });

const Goal = mongoose.model('Goal', goalSchema);

export default Goal;
export { isValidCalendarDate };
