import { apiRequest, requireApiResponse } from "./client";

export type GoalStatus = "not_started" | "in_progress" | "completed";

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  /** ISO date (yyyy-mm-dd). */
  targetDate: string;
  status: GoalStatus;
  progress: number; // 0–100
}

export interface GoalInput {
  title: string;
  description: string;
  category: string;
  targetDate: string;
}

export const GOAL_CATEGORIES = [
  "Health",
  "Learning",
  "Career",
  "Finance",
  "Personal",
  "Travel",
] as const;

export function statusFromProgress(progress: number): GoalStatus {
  if (progress >= 100) return "completed";
  if (progress > 0) return "in_progress";
  return "not_started";
}

function normalizeGoal(goal: Goal): Goal {
  return { ...goal, status: statusFromProgress(goal.progress) };
}

export async function getGoals(): Promise<Goal[]> {
  return requireApiResponse(await apiRequest<Goal[]>("/goals"), "goals").map(
    normalizeGoal,
  );
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  return normalizeGoal(requireApiResponse(
    await apiRequest<Goal>("/goals", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    "goal",
  ));
}

export async function updateGoal(
  id: string,
  input: GoalInput,
): Promise<GoalInput & { id: string }> {
  return normalizeGoal(requireApiResponse(
    await apiRequest<Goal>(`/goals/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
    "goal",
  ));
}

export async function updateGoalProgress(
  id: string,
  progress: number,
): Promise<{ id: string; progress: number; status: GoalStatus }> {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const goal = requireApiResponse(
    await apiRequest<Goal>(`/goals/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({ progress: clamped }),
    }),
    "goal",
  );
  return {
    id: goal.id,
    progress: goal.progress,
    status: statusFromProgress(goal.progress),
  };
}

export async function deleteGoal(id: string): Promise<{ id: string }> {
  await apiRequest<void>(`/goals/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return { id };
}
