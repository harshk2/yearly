import mongoose from 'mongoose';

export const TASK_CATEGORIES = [
  'Health',
  'Learning',
  'Career',
  'Finance',
  'Personal',
  'Travel',
];

export const TASK_PRIORITIES = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title must be at most 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Task description must be at most 2000 characters'],
    },
    // Mirrors the frontend contract (yyyy-mm-dd). Stored as a Date at UTC
    // midnight; the API layer serialises it back to a date-only string.
    dueDate: {
      type: Date,
      required: [true, 'Task due date is required'],
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'Due date must be a valid date',
      },
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
      },
      default: 'medium',
    },
    category: {
      type: String,
      required: [true, 'Task category is required'],
      enum: {
        values: TASK_CATEGORIES,
        message: `Category must be one of: ${TASK_CATEGORIES.join(', ')}`,
      },
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Powers the date-sorted lists and Today/Upcoming filters.
taskSchema.index({ dueDate: 1, completed: 1 });
taskSchema.index({ category: 1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
