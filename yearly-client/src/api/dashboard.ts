/**
 * Dashboard data contract.
 *
 * Components only depend on these types and the functions below, so the
 * sample data here can be swapped for real MongoDB-backed API calls
 * (e.g. `api.get("/dashboard")`) without touching the page markup.
 */

export interface GoalSummary {
  id: string;
  title: string;
  progress: number; // 0–100
}

export type TaskPriority = "low" | "normal" | "high";

export interface TodayTask {
  id: string;
  title: string;
  goalTitle: string;
  time: string;
  priority: TaskPriority;
  completed: boolean;
}

export interface WeekDay {
  day: string; // e.g. "Mon"
  date: number;
  tasksDone: number;
  tasksTotal: number;
  isToday: boolean;
  isPast: boolean;
}

export type HabitPeriod = "day" | "week" | "month";

export interface HabitPreview {
  id: string;
  title: string;
  streakDays: number;
  period: HabitPeriod;
  /** Day dots for the last 7 days, oldest first. true = checked in. */
  last7Days: boolean[];
  checkedToday: boolean;
}

export interface YearlyOverview {
  yearLabel: string;
  /** Days remaining in the year (e.g. 342). */
  daysRemaining: number;
  /** Fraction of the year already elapsed, 0–100. */
  yearProgress: number;
  goals: GoalSummary[];
  activeGoalsCount: number;
  completedTasksThisWeek: number;
}

export interface DashboardData {
  greetingName: string;
  overview: YearlyOverview;
  todayTasks: TodayTask[];
  week: WeekDay[];
  habits: HabitPreview[];
}

/** Placeholder API — replace the body with a real fetch when the API exists. */
export async function getDashboardData(): Promise<DashboardData> {
  return SAMPLE_DASHBOARD;
}

const SAMPLE_DASHBOARD: DashboardData = {
  greetingName: "there",
  overview: {
    yearLabel: "2026",
    daysRemaining: 19,
    yearProgress: 95,
    activeGoalsCount: 4,
    completedTasksThisWeek: 16,
    goals: [
      { id: "goal-read", title: "Read 24 books", progress: 71 },
      { id: "goal-fit", title: "Run a half-marathon", progress: 54 },
      { id: "goal-learn", title: "Learn piano basics", progress: 38 },
      { id: "goal-save", title: "Build an emergency fund", progress: 62 },
    ],
  },
  todayTasks: [
    {
      id: "task-1",
      title: "Review weekly goals",
      goalTitle: "Run a half-marathon",
      time: "9:00",
      priority: "normal",
      completed: true,
    },
    {
      id: "task-2",
      title: "Read 30 pages before breakfast",
      goalTitle: "Read 24 books",
      time: "10:30",
      priority: "high",
      completed: true,
    },
    {
      id: "task-3",
      title: "30-minute piano practice",
      goalTitle: "Learn piano basics",
      time: "17:00",
      priority: "normal",
      completed: false,
    },
    {
      id: "task-4",
      title: "Plan tomorrow's long run",
      goalTitle: "Run a half-marathon",
      time: "20:00",
      priority: "low",
      completed: false,
    },
  ],
  week: [
    { day: "Mon", date: 7, tasksDone: 4, tasksTotal: 5, isToday: false, isPast: true },
    { day: "Tue", date: 8, tasksDone: 3, tasksTotal: 4, isToday: false, isPast: true },
    { day: "Wed", date: 9, tasksDone: 5, tasksTotal: 6, isToday: false, isPast: true },
    { day: "Thu", date: 10, tasksDone: 2, tasksTotal: 5, isToday: false, isPast: true },
    { day: "Fri", date: 11, tasksDone: 5, tasksTotal: 6, isToday: false, isPast: true },
    { day: "Sat", date: 12, tasksDone: 2, tasksTotal: 4, isToday: false, isPast: true },
    { day: "Sun", date: 13, tasksDone: 2, tasksTotal: 4, isToday: true, isPast: false },
  ],
  habits: [
    {
      id: "habit-read",
      title: "Read before bed",
      streakDays: 12,
      period: "day",
      last7Days: [true, true, true, true, false, true, true],
      checkedToday: true,
    },
    {
      id: "habit-move",
      title: "Move for 20 minutes",
      streakDays: 5,
      period: "day",
      last7Days: [true, false, true, true, true, false, false],
      checkedToday: false,
    },
    {
      id: "habit-no-sugar",
      title: "No added sugar",
      streakDays: 21,
      period: "day",
      last7Days: [true, true, true, true, true, true, true],
      checkedToday: true,
    },
  ],
};
