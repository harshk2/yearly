import type { Note } from "../../api/notes";

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

function formatNoteDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * One note card: optional category, serif title, a short content preview
 * clamped to three lines, and the last-updated date with Edit/Delete.
 */
function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  return (
    <article className="card note-card" aria-labelledby={`note-title-${note.id}`}>
      <header className="note-card__head">
        {note.category ? (
          <span className="goal-card__category">{note.category}</span>
        ) : null}
        <h3 id={`note-title-${note.id}`} className="note-card__title">
          {note.title}
        </h3>
      </header>

      <p className="note-card__preview">{note.content}</p>

      <footer className="note-card__foot">
        <time className="note-card__date" dateTime={note.updatedAt}>
          Updated {formatNoteDate(note.updatedAt)}
        </time>
        <span className="note-card__actions">
          <button
            type="button"
            className="text-button"
            onClick={() => onEdit(note)}
            aria-label={`Edit ${note.title}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="text-button text-button--danger"
            onClick={() => onDelete(note)}
            aria-label={`Delete ${note.title}`}
          >
            Delete
          </button>
        </span>
      </footer>
    </article>
  );
}

export default NoteCard;
