/**
 * Tasks data contract.
 *
 * Components only depend on these types and the functions below, so the
 * sample data here can be swapped for real MongoDB-backed API calls
 * (e.g. `api.get("/tasks")`) without touching the page markup. The shape
 * mirrors the planned MongoDB `tasks` collection (userId added server-side).
 */

export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description: string;
  /** ISO date (yyyy-mm-dd). */
  dueDate: string;
  priority: TaskPriority;
  category: string;
  completed: boolean;
}

export interface TaskInput {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  category: string;
}

export const TASK_CATEGORIES = [
  "Health",
  "Learning",
  "Career",
  "Finance",
  "Personal",
  "Travel",
] as const;

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** Local yyyy-mm-dd for today, used by the Today/Upcoming filters. */
export function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Earliest due tasks first; completed tasks sink to the end of their date. */
export function sortTasksByDueDate(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.title.localeCompare(b.title);
  });
}

/** Placeholder API — replace the bodies with real fetches when the API exists. */
export async function getTasks(): Promise<Task[]> {
  return sortTasksByDueDate(SAMPLE_TASKS.map((task) => ({ ...task })));
}

export async function createTask(input: TaskInput): Promise<Task> {
  return {
    id: `task-${Date.now()}`,
    ...input,
    completed: false,
  };
}

export async function updateTask(
  id: string,
  input: TaskInput,
): Promise<TaskInput & { id: string }> {
  return { id, ...input };
}

export async function updateTaskCompleted(
  id: string,
  completed: boolean,
): Promise<{ id: string; completed: boolean }> {
  return { id, completed };
}

export async function deleteTask(id: string): Promise<{ id: string }> {
  return { id };
}

const SAMPLE_TASKS: Task[] = [
  {
    id: "task-review",
    title: "Review this week's priorities",
    description: "Ten quiet minutes with a notebook before the week begins.",
    dueDate: "2026-12-13",
    priority: "medium",
    category: "Personal",
    completed: true,
  },
  {
    id: "task-read-pages",
    title: "Read 30 pages before breakfast",
    description: "Continue the current novel — a small, steady habit.",
    dueDate: "2026-12-13",
    priority: "high",
    category: "Learning",
    completed: true,
  },
  {
    id: "task-piano",
    title: "30-minute piano practice",
    description: "Scales and the new piece, slowly and without rushing.",
    dueDate: "2026-12-13",
    priority: "medium",
    category: "Learning",
    completed: false,
  },
  {
    id: "task-long-run",
    title: "Plan tomorrow's long run",
    description: "Pick a route, check the weather, and lay out kit the night before.",
    dueDate: "2026-12-13",
    priority: "low",
    category: "Health",
    completed: false,
  },
  {
    id: "task-budget",
    title: "Check monthly budget",
    description: "Review spending and move the usual amount to savings.",
    dueDate: "2026-12-15",
    priority: "medium",
    category: "Finance",
    completed: false,
  },
  {
    id: "task-dentist",
    title: "Book a dentist check-up",
    description: "",
    dueDate: "2026-12-17",
    priority: "low",
    category: "Health",
    completed: false,
  },
  {
    id: "task-course",
    title: "Finish module 4 of the design course",
    description: "Take notes on the final section before the project brief.",
    dueDate: "2026-12-19",
    priority: "high",
    category: "Career",
    completed: false,
  },
  {
    id: "task-gifts",
    title: "Buy thoughtful gifts for family",
    description: "Shortlist a few ideas, then order in one go.",
    dueDate: "2026-12-20",
    priority: "medium",
    category: "Personal",
    completed: false,
  },
];
