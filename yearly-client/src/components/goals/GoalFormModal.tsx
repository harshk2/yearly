import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { GOAL_CATEGORIES, type Goal, type GoalInput } from "../../api/goals";

interface GoalFormModalProps {
  open: boolean;
  goal: Goal | null;
  onClose: () => void;
  onSubmit: (values: GoalInput) => void;
}

const EMPTY_VALUES: GoalInput = {
  title: "",
  description: "",
  category: GOAL_CATEGORIES[0],
  targetDate: `${new Date().getFullYear()}-12-31`,
};

/** Add / edit goal overlay. Editing keeps the goal's progress and status. */
function GoalFormModal({ open, goal, onClose, onSubmit }: GoalFormModalProps) {
  const [values, setValues] = useState<GoalInput>(EMPTY_VALUES);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setValues(
      goal
        ? {
            title: goal.title,
            description: goal.description,
            category: goal.category,
            targetDate: goal.targetDate,
          }
        : EMPTY_VALUES,
    );
    setError("");
  }, [open, goal]);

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

  const isEditing = goal !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title) {
      setError("Please give your goal a title.");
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
        aria-labelledby="goal-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__head">
          <h2 id="goal-form-title" className="modal__title">
            {isEditing ? "Edit goal" : "Add a goal"}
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

        <form className="goal-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="field__input"
              type="text"
              value={values.title}
              placeholder="e.g. Read 24 books"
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
              placeholder="A short line about why this matters…"
              onChange={(event) =>
                setValues({ ...values, description: event.target.value })
              }
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Category</span>
              <select
                className="field__input"
                value={values.category}
                onChange={(event) =>
                  setValues({ ...values, category: event.target.value })
                }
              >
                {GOAL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">Target date</span>
              <input
                className="field__input"
                type="date"
                value={values.targetDate}
                onChange={(event) =>
                  setValues({ ...values, targetDate: event.target.value })
                }
              />
            </label>
          </div>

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
              {isEditing ? "Save changes" : "Add goal"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default GoalFormModal;
