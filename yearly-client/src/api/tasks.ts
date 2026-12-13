import { apiRequest, requireApiResponse } from "./client";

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

export async function getTasks(): Promise<Task[]> {
  return sortTasksByDueDate(
    requireApiResponse(await apiRequest<Task[]>("/tasks"), "tasks"),
  );
}

export async function createTask(input: TaskInput): Promise<Task> {
  return requireApiResponse(
    await apiRequest<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    "task",
  );
}

export async function updateTask(
  id: string,
  input: TaskInput,
): Promise<TaskInput & { id: string }> {
  return requireApiResponse(
    await apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
    "task",
  );
}

export async function updateTaskCompleted(
  id: string,
  completed: boolean,
): Promise<{ id: string; completed: boolean }> {
  const task = requireApiResponse(
    await apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({ completed }),
    }),
    "task",
  );
  return { id: task.id, completed: task.completed };
}

export async function deleteTask(id: string): Promise<{ id: string }> {
  await apiRequest<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return { id };
}
