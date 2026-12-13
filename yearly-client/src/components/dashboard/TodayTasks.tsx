import type { TodayTask } from "../../api/dashboard";
import SectionCard from "../ui/SectionCard";

interface TodayTasksProps {
  tasks: TodayTask[];
  onToggle: (id: string) => void;
  disabled?: boolean;
}

function TodayTasks({ tasks, onToggle, disabled = false }: TodayTasksProps) {
  const done = tasks.filter((task) => task.completed).length;

  return (
    <SectionCard title="Today's tasks" meta={`${done} of ${tasks.length} done`}>
      {tasks.length === 0 ? (
        <p className="empty-note">Nothing scheduled for today. Enjoy the quiet.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => {
            const checkboxId = `today-task-${task.id}`;
            return (
              <li
                key={task.id}
                className={
                  task.completed ? "task-item task-item--done" : "task-item"
                }
              >
                <input
                  id={checkboxId}
                  className="task-item__checkbox"
                  type="checkbox"
                  checked={task.completed}
                  disabled={disabled}
                  onChange={() => onToggle(task.id)}
                />
                <label htmlFor={checkboxId} className="task-item__body">
                  <span className="task-item__title">{task.title}</span>
                  <span className="task-item__meta">
                    {task.category} · {task.dueDate}
                    {task.priority === "high" ? " · High priority" : ""}
                  </span>
                </label>
                {task.priority === "high" ? (
                  <span
                    className="task-item__dot"
                    role="img"
                    aria-label="High priority"
                    title="High priority"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export default TodayTasks;
