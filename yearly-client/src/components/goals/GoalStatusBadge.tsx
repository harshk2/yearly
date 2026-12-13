import type { GoalStatus } from "../../api/goals";

export const STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

interface GoalStatusBadgeProps {
  status: GoalStatus;
}

/** Quiet pill badge — sage for in-progress, plain stone otherwise. */
function GoalStatusBadge({ status }: GoalStatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export default GoalStatusBadge;
