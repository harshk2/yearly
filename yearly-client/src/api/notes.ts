import { apiRequest, requireApiResponse } from "./client";

export interface Note {
  id: string;
  title: string;
  content: string;
  /** Optional category label; empty string means uncategorised. */
  category: string;
  /** ISO timestamps. */
  createdAt: string;
  updatedAt: string;
}

export interface NoteInput {
  title: string;
  content: string;
  category: string;
}

export const NOTE_CATEGORIES = [
  "Reflection",
  "Ideas",
  "Plans",
  "Learning",
  "Personal",
] as const;

/** Most recently updated notes first. */
export function sortNotesByUpdatedAt(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Case-insensitive match on title or content. Empty query matches all. */
export function searchNotes(notes: Note[], query: string): Note[] {
  const term = query.trim().toLowerCase();
  if (!term) return notes;
  return notes.filter(
    (note) =>
      note.title.toLowerCase().includes(term) ||
      note.content.toLowerCase().includes(term),
  );
}

export async function getNotes(): Promise<Note[]> {
  return sortNotesByUpdatedAt(
    requireApiResponse(await apiRequest<Note[]>("/notes"), "notes"),
  );
}

export async function createNote(input: NoteInput): Promise<Note> {
  return requireApiResponse(
    await apiRequest<Note>("/notes", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    "note",
  );
}

export async function updateNote(
  id: string,
  input: NoteInput,
): Promise<NoteInput & { id: string; updatedAt: string }> {
  return requireApiResponse(
    await apiRequest<Note>(`/notes/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
    "note",
  );
}

export async function deleteNote(id: string): Promise<{ id: string }> {
  await apiRequest<void>(`/notes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return { id };
}
