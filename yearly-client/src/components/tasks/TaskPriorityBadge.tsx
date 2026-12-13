import { PRIORITY_LABELS, type TaskPriority } from "../../api/tasks";

interface TaskPriorityBadgeProps {
  priority: TaskPriority;
}

/** Quiet pill badge — sage outline for high, stone for the rest. No bright colours. */
function TaskPriorityBadge({ priority }: TaskPriorityBadgeProps) {
  return (
    <span className={`priority-badge priority-badge--${priority}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export default TaskPriorityBadge;
