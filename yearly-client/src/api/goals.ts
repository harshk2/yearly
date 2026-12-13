/**
 * Goals data contract.
 *
 * Components only depend on these types and the functions below, so the
 * sample data here can be swapped for real MongoDB-backed API calls
 * (e.g. `api.get("/goals")`) without touching the page markup. The shape
 * mirrors the planned MongoDB `goals` collection (userId added server-side).
 */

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

/** Placeholder API — replace the bodies with real fetches when the API exists. */
export async function getGoals(): Promise<Goal[]> {
  return SAMPLE_GOALS.map((goal) => ({ ...goal }));
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  return {
    id: `goal-${Date.now()}`,
    ...input,
    status: "not_started",
    progress: 0,
  };
}

export async function updateGoal(
  id: string,
  input: GoalInput,
): Promise<GoalInput & { id: string }> {
  return { id, ...input };
}

export async function updateGoalProgress(
  id: string,
  progress: number,
): Promise<{ id: string; progress: number; status: GoalStatus }> {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return { id, progress: clamped, status: statusFromProgress(clamped) };
}

export async function deleteGoal(id: string): Promise<{ id: string }> {
  return { id };
}

const SAMPLE_GOALS: Goal[] = [
  {
    id: "goal-read",
    title: "Read 24 books",
    description: "A mix of fiction and non-fiction, finishing one every two weeks.",
    category: "Learning",
    targetDate: "2026-12-20",
    status: "in_progress",
    progress: 71,
  },
  {
    id: "goal-fit",
    title: "Run a half-marathon",
    description: "Train steadily towards a comfortable 21K finish in the autumn.",
    category: "Health",
    targetDate: "2026-10-11",
    status: "in_progress",
    progress: 54,
  },
  {
    id: "goal-learn",
    title: "Learn piano basics",
    description: "Thirty calm minutes of practice a few evenings a week.",
    category: "Learning",
    targetDate: "2026-12-31",
    status: "in_progress",
    progress: 38,
  },
  {
    id: "goal-save",
    title: "Build an emergency fund",
    description: "Save a little each month until three months of expenses are covered.",
    category: "Finance",
    targetDate: "2026-12-31",
    status: "in_progress",
    progress: 62,
  },
  {
    id: "goal-travel",
    title: "Visit Japan in spring",
    description: "Plan a slow two-week trip around cherry blossom season.",
    category: "Travel",
    targetDate: "2027-03-28",
    status: "not_started",
    progress: 0,
  },
  {
    id: "goal-trip",
    title: "Weekend trip to the coast",
    description: "A small recharge with friends — booked and enjoyed.",
    category: "Personal",
    targetDate: "2026-06-14",
    status: "completed",
    progress: 100,
  },
];
