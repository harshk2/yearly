import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  PRIORITY_LABELS,
  TASK_CATEGORIES,
  todayIsoDate,
  type Task,
  type TaskInput,
  type TaskPriority,
} from "../../api/tasks";

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskInput) => void;
}

const EMPTY_VALUES: TaskInput = {
  title: "",
  description: "",
  dueDate: todayIsoDate(),
  priority: "medium",
  category: TASK_CATEGORIES[0],
};

const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

/** Add / edit task overlay — same modal pattern as the Goals form. */
function TaskFormModal({ open, task, onClose, onSubmit }: TaskFormModalProps) {
  const [values, setValues] = useState<TaskInput>(EMPTY_VALUES);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setValues(
      task
        ? {
            title: task.title,
            description: task.description,
            dueDate: task.dueDate,
            priority: task.priority,
            category: task.category,
          }
        : EMPTY_VALUES,
    );
    setError("");
  }, [open, task]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const isEditing = task !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title) {
      setError("Please give your task a title.");
      return;
    }
    if (!values.dueDate) {
      setError("Please choose a due date.");
      return;
    }
    const due = new Date(`${values.dueDate}T00:00:00`);
    if (Number.isNaN(due.getTime())) {
      setError("That due date doesn't look valid. Please pick a date.");
      return;
    }
    onSubmit({ ...values, title });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__head">
          <h2 id="task-form-title" className="modal__title">
            {isEditing ? "Edit task" : "Add a task"}
          </h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="field__input"
              type="text"
              value={values.title}
              placeholder="e.g. Plan tomorrow's long run"
              autoFocus
              onChange={(event) =>
                setValues({ ...values, title: event.target.value })
              }
            />
          </label>

          <label className="field">
            <span className="field__label">Description</span>
            <textarea
              className="field__input field__textarea"
              rows={3}
              value={values.description}
              placeholder="Any helpful detail — optional…"
              onChange={(event) =>
                setValues({ ...values, description: event.target.value })
              }
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Due date</span>
              <input
                className="field__input"
                type="date"
                value={values.dueDate}
                onChange={(event) =>
                  setValues({ ...values, dueDate: event.target.value })
                }
              />
            </label>

            <label className="field">
              <span className="field__label">Priority</span>
              <select
                className="field__input"
                value={values.priority}
                onChange={(event) =>
                  setValues({
                    ...values,
                    priority: event.target.value as TaskPriority,
                  })
                }
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field__label">Category</span>
            <select
              className="field__input"
              value={values.category}
              onChange={(event) =>
                setValues({ ...values, category: event.target.value })
              }
            >
              {TASK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <footer className="modal__foot">
            <button type="button" className="button button--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button--primary">
              {isEditing ? "Save changes" : "Add task"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default TaskFormModal;
