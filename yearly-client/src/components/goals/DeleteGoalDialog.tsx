import { useEffect } from "react";
import type { Goal } from "../../api/goals";

interface DeleteGoalDialogProps {
  goal: Goal | null;
  onCancel: () => void;
  onConfirm: (goal: Goal) => void;
}

/** Small confirmation before removing a goal. */
function DeleteGoalDialog({ goal, onCancel, onConfirm }: DeleteGoalDialogProps) {
  useEffect(() => {
    if (!goal) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [goal, onCancel]);

  if (!goal) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <section
        className="modal modal--small"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-goal-title"
        aria-describedby="delete-goal-text"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-goal-title" className="modal__title">
          Delete this goal?
        </h2>
        <p id="delete-goal-text" className="modal__text">
          “{goal.title}” will be removed from your list. This can&apos;t be undone.
        </p>
        <footer className="modal__foot">
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Keep goal
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => onConfirm(goal)}
          >
            Delete goal
          </button>
        </footer>
      </section>
    </div>
  );
}

export default DeleteGoalDialog;
