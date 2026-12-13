import { getGoals } from "./goals";
import { getHabits, getLast7Days, isCheckedInOn } from "./habits";
import { getTasks, todayIsoDate } from "./tasks";

export interface GoalSummary {
  id: string;
  title: string;
  progress: number; // 0–100
}

export type TaskPriority = "low" | "normal" | "high";

export interface TodayTask {
  id: string;
  title: string;
  category: string;
  dueDate: string;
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

export async function getDashboardData(): Promise<DashboardData> {
  const [goals, tasks, habits] = await Promise.all([
    getGoals(),
    getTasks(),
    getHabits(),
  ]);
  const today = todayIsoDate();
  const now = new Date();
  const year = now.getFullYear();
  const dayOfYear =
    Math.floor(
      (Date.UTC(year, now.getMonth(), now.getDate()) - Date.UTC(year, 0, 1)) /
        86_400_000,
    ) + 1;
  const daysInYear = Math.floor(
    (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000,
  );
  const monday = new Date(year, now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const mondayIso = localIsoDate(monday);
  const activeGoals = goals.filter((goal) => goal.status !== "completed");
  const thisWeekTasks = tasks.filter(
    (task) => task.dueDate >= mondayIso && task.dueDate <= today,
  );
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const isoDate = localIsoDate(date);
    const dayTasks = tasks.filter((task) => task.dueDate === isoDate);
    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.getDate(),
      tasksDone: dayTasks.filter((task) => task.completed).length,
      tasksTotal: dayTasks.length,
      isToday: isoDate === today,
      isPast: isoDate < today,
    };
  });

  return {
    greetingName: "there",
    overview: {
      yearLabel: String(year),
      daysRemaining: daysInYear - dayOfYear + 1,
      yearProgress: (dayOfYear / daysInYear) * 100,
      goals: activeGoals.map(({ id, title, progress }) => ({
        id,
        title,
        progress,
      })),
      activeGoalsCount: activeGoals.length,
      completedTasksThisWeek: thisWeekTasks.filter((task) => task.completed)
        .length,
    },
    todayTasks: tasks
      .filter((task) => task.dueDate === today)
      .map((task) => ({
        id: task.id,
        title: task.title,
        category: task.category,
        dueDate: task.dueDate,
        priority: task.priority === "medium" ? "normal" : task.priority,
        completed: task.completed,
      })),
    week,
    habits: habits.map((habit) => ({
      id: habit.id,
      title: habit.title,
      streakDays: habit.streakDays,
      period: habit.frequency.kind === "daily" ? "day" : "week",
      last7Days: getLast7Days(habit).map((day) => day.done),
      checkedToday: isCheckedInOn(habit, today),
    })),
  };
}

function localIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
