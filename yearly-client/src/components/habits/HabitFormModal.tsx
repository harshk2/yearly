import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  WEEKDAY_LABELS,
  WEEKDAY_NUMBERS,
  type Habit,
  type HabitFrequencyKind,
  type HabitInput,
} from "../../api/habits";

interface HabitFormModalProps {
  open: boolean;
  habit: Habit | null;
  onClose: () => void;
  onSubmit: (values: HabitInput) => void;
}

const EMPTY_VALUES: HabitInput = {
  title: "",
  description: "",
  frequency: { kind: "daily", weekdays: [] },
};

/** Add / edit habit overlay — same modal pattern as Goals and Tasks. */
function HabitFormModal({ open, habit, onClose, onSubmit }: HabitFormModalProps) {
  const [values, setValues] = useState<HabitInput>(EMPTY_VALUES);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setValues(
      habit
        ? {
            title: habit.title,
            description: habit.description,
            frequency: {
              kind: habit.frequency.kind,
              weekdays: [...habit.frequency.weekdays],
            },
          }
        : EMPTY_VALUES,
    );
    setError("");
  }, [open, habit]);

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

  const isEditing = habit !== null;

  function setFrequencyKind(kind: HabitFrequencyKind) {
    setValues((current) => ({
      ...current,
      frequency:
        kind === "daily"
          ? { kind: "daily", weekdays: [] }
          : {
              kind: "selected_weekdays",
              weekdays:
                current.frequency.weekdays.length > 0
                  ? current.frequency.weekdays
                  : [1, 3, 5],
            },
    }));
  }

  function toggleWeekday(day: number) {
    setValues((current) => {
      const selected = new Set(current.frequency.weekdays);
      if (selected.has(day)) {
        selected.delete(day);
      } else {
        selected.add(day);
      }
      return {
        ...current,
        frequency: {
          kind: "selected_weekdays",
          weekdays: [...selected].sort((a, b) => a - b),
        },
      };
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title) {
      setError("Please give your habit a name.");
      return;
    }
    if (
      values.frequency.kind === "selected_weekdays" &&
      values.frequency.weekdays.length === 0
    ) {
      setError("Please pick at least one day for this habit.");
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
        aria-labelledby="habit-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__head">
          <h2 id="habit-form-title" className="modal__title">
            {isEditing ? "Edit habit" : "Add a habit"}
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

        <form className="habit-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field__label">Name</span>
            <input
              className="field__input"
              type="text"
              value={values.title}
              placeholder="e.g. Read before bed"
              autoFocus
              onChange={(event) =>
                setValues({ ...values, title: event.target.value })
              }
            />
          </label>

          <label className="field">
            <span className="field__label">Description <span className="field__optional">(optional)</span></span>
            <textarea
              className="field__input field__textarea"
              rows={3}
              value={values.description}
              placeholder="A gentle reminder of why this matters…"
              onChange={(event) =>
                setValues({ ...values, description: event.target.value })
              }
            />
          </label>

          <fieldset className="field habit-frequency">
            <legend className="field__label">Frequency</legend>
            <div className="habit-frequency__options" role="radiogroup" aria-label="Frequency">
              <button
                type="button"
                role="radio"
                aria-checked={values.frequency.kind === "daily"}
                className={
                  values.frequency.kind === "daily"
                    ? "filter-pill filter-pill--active"
                    : "filter-pill"
                }
                onClick={() => setFrequencyKind("daily")}
              >
                Every day
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={values.frequency.kind === "selected_weekdays"}
                className={
                  values.frequency.kind === "selected_weekdays"
                    ? "filter-pill filter-pill--active"
                    : "filter-pill"
                }
                onClick={() => setFrequencyKind("selected_weekdays")}
              >
                Selected weekdays
              </button>
            </div>

            {values.frequency.kind === "selected_weekdays" ? (
              <div className="weekday-pills" role="group" aria-label="Choose weekdays">
                {WEEKDAY_NUMBERS.map((day) => {
                  const selected = values.frequency.weekdays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={
                        selected
                          ? "weekday-pill weekday-pill--selected"
                          : "weekday-pill"
                      }
                      aria-pressed={selected}
                      aria-label={WEEKDAY_LABELS[day]}
                      onClick={() => toggleWeekday(day)}
                    >
                      {WEEKDAY_LABELS[day]}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </fieldset>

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
              {isEditing ? "Save changes" : "Add habit"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default HabitFormModal;
