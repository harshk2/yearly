import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "../api/client";
import {
  createNote,
  deleteNote,
  getNotes,
  searchNotes,
  sortNotesByUpdatedAt,
  updateNote,
  type Note,
  type NoteInput,
} from "../api/notes";
import DeleteNoteDialog from "../components/notes/DeleteNoteDialog";
import NoteCard from "../components/notes/NoteCard";
import NoteFormModal from "../components/notes/NoteFormModal";

/**
 * Notes page: a simple space to capture thoughts, reflections, ideas and
 * plans. All data flows through src/api/notes.ts so it can later call
 * Express/MongoDB; search and category filtering are client-side.
 */
function NotesPage() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingNote, setDeletingNote] = useState<Note | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    getNotes()
      .then((loaded) => {
        if (!cancelled) setNotes(loaded);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getApiErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  /** Categories actually present in the notes, plus the uncategorised ones. */
  const categories = useMemo(() => {
    const present = new Set<string>();
    for (const note of notes ?? []) {
      if (note.category) present.add(note.category);
    }
    const hasUncategorised = (notes ?? []).some((note) => !note.category);
    return [
      ...(hasUncategorised ? ["Uncategorised"] : []),
      ...[...present].sort(),
    ];
  }, [notes]);

  const visibleNotes = useMemo(() => {
    if (!notes) return [];
    const byCategory =
      category === "all"
        ? notes
        : notes.filter((note) =>
            category === "Uncategorised"
              ? !note.category
              : note.category === category,
          );
    return sortNotesByUpdatedAt(searchNotes(byCategory, query));
  }, [notes, category, query]);

  const isFiltering = query.trim() !== "" || category !== "all";

  function openAdd() {
    setEditingNote(null);
    setFormOpen(true);
  }

  function openEdit(note: Note) {
    setEditingNote(note);
    setFormOpen(true);
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  async function handleSubmit(values: NoteInput) {
    setActionError(null);
    try {
      if (editingNote) {
        const result = await updateNote(editingNote.id, values);
        setNotes((current) =>
          sortNotesByUpdatedAt(
            (current ?? []).map((note) =>
              note.id === result.id
                ? { ...note, ...values, updatedAt: result.updatedAt }
                : note,
            ),
          ),
        );
      } else {
        const created = await createNote(values);
        setNotes((current) =>
          sortNotesByUpdatedAt([created, ...(current ?? [])]),
        );
      }
      setFormOpen(false);
      setEditingNote(null);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  async function handleDeleteConfirm(note: Note) {
    setActionError(null);
    try {
      await deleteNote(note.id);
      setNotes((current) =>
        (current ?? []).filter((item) => item.id !== note.id),
      );
      setDeletingNote(null);
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  return (
    <section className="page notes-page" aria-labelledby="notes-title">
      <div className="page__head goals-page__head">
        <div>
          <p className="page__eyebrow">Thoughts, kept</p>
          <h1 id="notes-title" className="page__title">
            Notes
          </h1>
          <p className="page__tagline">
            A simple space for reflections, ideas and plans — written down
            before they drift away.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={openAdd}>
          + Add note
        </button>
      </div>

      {actionError ? <p className="form-error" role="alert">{actionError}</p> : null}

      <div className="notes-tools">
        <label className="notes-search">
          <span className="sr-only">Search notes</span>
          <svg
            className="notes-search__icon"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            className="field__input notes-search__input"
            type="search"
            value={query}
            placeholder="Search notes…"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={category === "all" ? "filter-pill filter-pill--active" : "filter-pill"}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All categories
          </button>
          {categories.map((item) => {
            const isActive = category === item;
            return (
              <button
                key={item}
                type="button"
                className={isActive ? "filter-pill filter-pill--active" : "filter-pill"}
                aria-pressed={isActive}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <p className="notes-count" aria-live="polite">
        {notes === null
          ? "Loading…"
          : `${visibleNotes.length} ${visibleNotes.length === 1 ? "note" : "notes"}`}
      </p>

      {notes === null && loadError ? (
        <div className="card card--empty" role="alert">
          <h2 className="card__title">Couldn&apos;t load your notes</h2>
          <p className="card__text">{loadError}</p>
          <button
            type="button"
            className="button button--primary goals-empty__action"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : notes === null ? (
        <div className="card card--empty" role="status" aria-live="polite">
          <p className="card__text">Loading your notes…</p>
        </div>
      ) : visibleNotes.length === 0 ? (
        <div className="card card--empty">
          <h2 className="card__title">
            {notes.length === 0
              ? "No notes yet"
              : isFiltering
                ? "No notes found"
                : "Nothing here"}
          </h2>
          <p className="card__text">
            {notes.length === 0
              ? "Capture your first thought — a reflection, an idea, or a plan for the weeks ahead."
              : isFiltering
                ? "Nothing matches your search. Try different words, or clear the filters to see everything again."
                : "No notes match this category yet."}
          </p>
          {isFiltering ? (
            <button
              type="button"
              className="button button--ghost goals-empty__action"
              onClick={clearFilters}
            >
              Clear search &amp; filters
            </button>
          ) : (
            <button
              type="button"
              className="button button--primary goals-empty__action"
              onClick={openAdd}
            >
              + Add note
            </button>
          )}
        </div>
      ) : (
        <div className="note-grid">
          {visibleNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={openEdit}
              onDelete={setDeletingNote}
            />
          ))}
        </div>
      )}

      <NoteFormModal
        open={formOpen}
        note={editingNote}
        onClose={() => {
          setFormOpen(false);
          setEditingNote(null);
        }}
        onSubmit={handleSubmit}
      />
      <DeleteNoteDialog
        note={deletingNote}
        onCancel={() => setDeletingNote(null)}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

export default NotesPage;
