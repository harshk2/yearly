import type { Task } from "../../api/tasks";
import TaskPriorityBadge from "./TaskPriorityBadge";

interface TaskItemProps {
  task: Task;
  today: string;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleCompleted: (task: Task, completed: boolean) => void;
}

function formatDueDate(isoDate: string, today: string): string {
  if (isoDate === today) return "Today";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * One task row: checkbox, title/description, due date, category,
 * priority badge and Edit/Delete actions — same quiet card language as Goals.
 */
function TaskItem({
  task,
  today,
  onEdit,
  onDelete,
  onToggleCompleted,
}: TaskItemProps) {
  const checkboxId = `task-complete-${task.id}`;
  const isOverdue = !task.completed && task.dueDate < today;

  return (
    <li className={task.completed ? "task-row task-row--done" : "task-row"}>
      <input
        id={checkboxId}
        className="task-row__checkbox"
        type="checkbox"
        checked={task.completed}
        aria-label={`Mark “${task.title}” as ${task.completed ? "not completed" : "completed"}`}
        onChange={(event) => onToggleCompleted(task, event.target.checked)}
      />

      <div className="task-row__body">
        <label htmlFor={checkboxId} className="task-row__title">
          {task.title}
        </label>
        {task.description ? (
          <p className="task-row__description">{task.description}</p>
        ) : null}
        <p className="task-row__meta">
          <span
            className={`task-row__due${isOverdue ? " task-row__due--overdue" : ""}`}
          >
            {formatDueDate(task.dueDate, today)}
            {isOverdue ? " · Overdue" : ""}
          </span>
          <span aria-hidden="true">·</span>
          <span>{task.category}</span>
        </p>
      </div>

      <div className="task-row__side">
        <TaskPriorityBadge priority={task.priority} />
        <div className="task-row__actions">
          <button
            type="button"
            className="text-button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="text-button text-button--danger"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

export default TaskItem;
