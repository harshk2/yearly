import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "../api/client";
import {
  createTask,
  deleteTask,
  getTasks,
  sortTasksByDueDate,
  todayIsoDate,
  updateTask,
  updateTaskCompleted,
  type Task,
  type TaskInput,
} from "../api/tasks";
import DeleteTaskDialog from "../components/tasks/DeleteTaskDialog";
import TaskFormModal from "../components/tasks/TaskFormModal";
import TaskItem from "../components/tasks/TaskItem";

type TaskFilter = "all" | "today" | "upcoming" | "completed" | "pending";

const FILTERS: { id: TaskFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "pending", label: "Pending" },
];

function matchesFilter(task: Task, filter: TaskFilter, today: string): boolean {
  switch (filter) {
    case "today":
      return task.dueDate === today;
    case "upcoming":
      return task.dueDate > today;
    case "completed":
      return task.completed;
    case "pending":
      return !task.completed;
    case "all":
    default:
      return true;
  }
}

function TasksPage() {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const today = todayIsoDate();

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    getTasks()
      .then((loaded) => {
        if (!cancelled) setTasks(loaded);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getApiErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const visibleTasks = useMemo(() => {
    if (!tasks) return [];
    return sortTasksByDueDate(
      tasks.filter((task) => matchesFilter(task, filter, today)),
    );
  }, [tasks, filter, today]);

  const summary = useMemo(() => {
    const list = tasks ?? [];
    const completed = list.filter((task) => task.completed).length;
    return {
      total: list.length,
      completed,
      pending: list.length - completed,
    };
  }, [tasks]);

  function openAdd() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  async function handleSubmit(values: TaskInput) {
    setActionError(null);
    try {
      if (editingTask) {
        await updateTask(editingTask.id, values);
        setTasks((current) =>
          sortTasksByDueDate(
            (current ?? []).map((task) =>
              task.id === editingTask.id ? { ...task, ...values } : task,
            ),
          ),
        );
      } else {
        const created = await createTask(values);
        setTasks((current) => sortTasksByDueDate([created, ...(current ?? [])]));
      }
      setFormOpen(false);
      setEditingTask(null);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  async function handleToggleCompleted(task: Task, completed: boolean) {
    setActionError(null);
    try {
      const result = await updateTaskCompleted(task.id, completed);
      setTasks((current) =>
        sortTasksByDueDate(
          (current ?? []).map((item) =>
            item.id === result.id
              ? { ...item, completed: result.completed }
              : item,
          ),
        ),
      );
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  async function handleDeleteConfirm(task: Task) {
    setActionError(null);
    try {
      await deleteTask(task.id);
      setTasks((current) =>
        (current ?? []).filter((item) => item.id !== task.id),
      );
      setDeletingTask(null);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  return (
    <section className="page tasks-page" aria-labelledby="tasks-title">
      <div className="page__head goals-page__head">
        <div>
          <p className="page__eyebrow">Day by day</p>
          <h1 id="tasks-title" className="page__title">
            Tasks
          </h1>
          <p className="page__tagline">
            Small daily actions that move your goals forward — one calm list,
            sorted by what&apos;s due soonest.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={openAdd}>
          + Add task
        </button>
      </div>

      {actionError ? <p className="form-error" role="alert">{actionError}</p> : null}

      <div className="goals-summary" role="list" aria-label="Task summary">
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.total}</span>
          <span className="goals-summary__label">Total tasks</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.completed}</span>
          <span className="goals-summary__label">Completed</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.pending}</span>
          <span className="goals-summary__label">Pending</span>
        </div>
      </div>

      <div className="goals-toolbar">
        <div className="filter-pills" role="group" aria-label="Filter tasks">
          {FILTERS.map((item) => {
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={
                  isActive ? "filter-pill filter-pill--active" : "filter-pill"
                }
                aria-pressed={isActive}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="goals-toolbar__count" aria-live="polite">
          {tasks === null
            ? "Loading…"
            : `${visibleTasks.length} ${visibleTasks.length === 1 ? "task" : "tasks"}`}
        </span>
      </div>

      {tasks === null && loadError ? (
        <div className="card card--empty" role="alert">
          <h2 className="card__title">Couldn&apos;t load your tasks</h2>
          <p className="card__text">{loadError}</p>
          <button
            type="button"
            className="button button--primary goals-empty__action"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : tasks === null ? (
        <div className="card card--empty" role="status" aria-live="polite">
          <p className="card__text">Loading your tasks…</p>
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="card card--empty">
          <h2 className="card__title">
            {tasks.length === 0 ? "No tasks yet" : "Nothing here"}
          </h2>
          <p className="card__text">
            {tasks.length === 0
              ? "Add your first task and it will appear here, sorted by due date."
              : "No tasks match this filter yet. Try another view, or add a new task."}
          </p>
          <button
            type="button"
            className="button button--primary goals-empty__action"
            onClick={openAdd}
          >
            + Add task
          </button>
        </div>
      ) : (
        <section className="card task-list-card" aria-label="Task list">
          <ul className="task-row-list">
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                today={today}
                onEdit={openEdit}
                onDelete={setDeletingTask}
                onToggleCompleted={handleToggleCompleted}
              />
            ))}
          </ul>
        </section>
      )}

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmit}
      />
      <DeleteTaskDialog
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

export default TasksPage;
