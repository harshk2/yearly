import { useEffect } from "react";
import type { Task } from "../../api/tasks";

interface DeleteTaskDialogProps {
  task: Task | null;
  onCancel: () => void;
  onConfirm: (task: Task) => void;
}

/** Small confirmation before removing a task — same pattern as Goals. */
function DeleteTaskDialog({ task, onCancel, onConfirm }: DeleteTaskDialogProps) {
  useEffect(() => {
    if (!task) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [task, onCancel]);

  if (!task) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <section
        className="modal modal--small"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-task-title"
        aria-describedby="delete-task-text"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-task-title" className="modal__title">
          Delete this task?
        </h2>
        <p id="delete-task-text" className="modal__text">
          “{task.title}” will be removed from your list. This can&apos;t be undone.
        </p>
        <footer className="modal__foot">
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Keep task
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => onConfirm(task)}
          >
            Delete task
          </button>
        </footer>
      </section>
    </div>
  );
}

export default DeleteTaskDialog;
