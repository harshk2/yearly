import { useEffect } from "react";
import type { Note } from "../../api/notes";

interface DeleteNoteDialogProps {
  note: Note | null;
  onCancel: () => void;
  onConfirm: (note: Note) => void;
}

/** Small confirmation before removing a note — same pattern as other pages. */
function DeleteNoteDialog({ note, onCancel, onConfirm }: DeleteNoteDialogProps) {
  useEffect(() => {
    if (!note) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [note, onCancel]);

  if (!note) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <section
        className="modal modal--small"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-note-title"
        aria-describedby="delete-note-text"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-note-title" className="modal__title">
          Delete this note?
        </h2>
        <p id="delete-note-text" className="modal__text">
          “{note.title}” will be removed from your notes. This can&apos;t be
          undone.
        </p>
        <footer className="modal__foot">
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Keep note
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => onConfirm(note)}
          >
            Delete note
          </button>
        </footer>
      </section>
    </div>
  );
}

export default DeleteNoteDialog;
