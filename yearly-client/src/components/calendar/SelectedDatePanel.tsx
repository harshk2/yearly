import type { Task } from "../../api/tasks";
import { formatLongDate } from "../../utils/calendar";
import { PRIORITY_LABELS } from "../../api/tasks";
import TaskPriorityBadge from "../tasks/TaskPriorityBadge";

interface SelectedDatePanelProps {
  date: string;
  today: string;
  tasks: Task[];
  loading: boolean;
}

/**
 * Tasks due on the selected date. Read-only by design — creating and
 * editing tasks stays on the Tasks page, so this panel simply lists
 * what is scheduled, with a calm empty state when nothing is due.
 */
function SelectedDatePanel({ date, today, tasks, loading }: SelectedDatePanelProps) {
  const doneCount = tasks.filter((task) => task.completed).length;
  const heading =
    date === today ? "Today" : formatLongDate(date);

  return (
    <section className="card calendar-panel" aria-labelledby="selected-date-title">
      <header className="calendar-panel__head">
        <div>
          <h2 id="selected-date-title" className="section-card__title">
            {heading}
          </h2>
          <p className="calendar-panel__sub">
            {date === today ? formatLongDate(date) : "Selected day"}
          </p>
        </div>
        {!loading && tasks.length > 0 ? (
          <span className="section-card__meta">
            {doneCount} of {tasks.length} done
          </span>
        ) : null}
      </header>

      {loading ? (
        <p className="empty-note" role="status" aria-live="polite">
          Loading tasks…
        </p>
      ) : tasks.length === 0 ? (
        <p className="empty-note">
          Nothing scheduled for this day. A quiet day is allowed, too — add a
          task from the Tasks page whenever you&apos;re ready.
        </p>
      ) : (
        <ul className="calendar-task-list">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={
                task.completed
                  ? "calendar-task calendar-task--done"
                  : "calendar-task"
              }
            >
              <span
                className={
                  task.completed
                    ? "calendar-task__check calendar-task__check--done"
                    : "calendar-task__check"
                }
                aria-hidden="true"
              >
                {task.completed ? "✓" : ""}
              </span>
              <span className="calendar-task__body">
                <span className="calendar-task__title">{task.title}</span>
                {task.description ? (
                  <span className="calendar-task__description">
                    {task.description}
                  </span>
                ) : null}
                <span className="calendar-task__meta">
                  {task.category} · {PRIORITY_LABELS[task.priority]} priority
                  {task.completed ? " · Done" : ""}
                </span>
              </span>
              <TaskPriorityBadge priority={task.priority} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default SelectedDatePanel;
