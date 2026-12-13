import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { NOTE_CATEGORIES, type Note, type NoteInput } from "../../api/notes";

interface NoteFormModalProps {
  open: boolean;
  note: Note | null;
  onClose: () => void;
  onSubmit: (values: NoteInput) => void;
}

const EMPTY_VALUES: NoteInput = {
  title: "",
  content: "",
  category: "",
};

/** Add / edit note overlay — same modal pattern as Goals, Tasks and Habits. */
function NoteFormModal({ open, note, onClose, onSubmit }: NoteFormModalProps) {
  const [values, setValues] = useState<NoteInput>(EMPTY_VALUES);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setValues(
      note
        ? {
            title: note.title,
            content: note.content,
            category: note.category,
          }
        : EMPTY_VALUES,
    );
    setError("");
  }, [open, note]);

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

  const isEditing = note !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = values.title.trim();
    const content = values.content.trim();
    if (!title) {
      setError("Please give your note a title.");
      return;
    }
    if (!content) {
      setError("Please write a little content for your note.");
      return;
    }
    onSubmit({ title, content, category: values.category });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__head">
          <h2 id="note-form-title" className="modal__title">
            {isEditing ? "Edit note" : "Add a note"}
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

        <form className="note-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="field__input"
              type="text"
              value={values.title}
              placeholder="e.g. Sunday evening ritual"
              autoFocus
              onChange={(event) =>
                setValues({ ...values, title: event.target.value })
              }
            />
          </label>

          <label className="field">
            <span className="field__label">Content</span>
            <textarea
              className="field__input field__textarea note-form__content"
              rows={7}
              value={values.content}
              placeholder="Write freely — thoughts, reflections, ideas…"
              onChange={(event) =>
                setValues({ ...values, content: event.target.value })
              }
            />
          </label>

          <label className="field">
            <span className="field__label">
              Category <span className="field__optional">(optional)</span>
            </span>
            <select
              className="field__input"
              value={values.category}
              onChange={(event) =>
                setValues({ ...values, category: event.target.value })
              }
            >
              <option value="">No category</option>
              {NOTE_CATEGORIES.map((category) => (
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
              {isEditing ? "Save changes" : "Add note"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default NoteFormModal;
