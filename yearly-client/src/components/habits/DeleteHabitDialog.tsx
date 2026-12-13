import { useEffect } from "react";
import type { Habit } from "../../api/habits";

interface DeleteHabitDialogProps {
  habit: Habit | null;
  onCancel: () => void;
  onConfirm: (habit: Habit) => void;
}

/** Small confirmation before removing a habit — same pattern as Goals/Tasks. */
function DeleteHabitDialog({ habit, onCancel, onConfirm }: DeleteHabitDialogProps) {
  useEffect(() => {
    if (!habit) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [habit, onCancel]);

  if (!habit) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <section
        className="modal modal--small"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-habit-title"
        aria-describedby="delete-habit-text"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-habit-title" className="modal__title">
          Delete this habit?
        </h2>
        <p id="delete-habit-text" className="modal__text">
          “{habit.title}” and its check-in history will be removed. This
          can&apos;t be undone.
        </p>
        <footer className="modal__foot">
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Keep habit
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => onConfirm(habit)}
          >
            Delete habit
          </button>
        </footer>
      </section>
    </div>
  );
}

export default DeleteHabitDialog;
