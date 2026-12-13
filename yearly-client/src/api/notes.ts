/**
 * Notes data contract.
 *
 * Components only depend on these types and the functions below, so the
 * sample data here can be swapped for real MongoDB-backed API calls
 * (e.g. `api.get("/notes")`) without touching the page markup. The shape
 * mirrors the planned MongoDB `notes` collection (userId added server-side).
 */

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

function nowIso(): string {
  return new Date().toISOString();
}

/** Placeholder API — replace the bodies with real fetches when the API exists. */
export async function getNotes(): Promise<Note[]> {
  return sortNotesByUpdatedAt(SAMPLE_NOTES.map((note) => ({ ...note })));
}

export async function createNote(input: NoteInput): Promise<Note> {
  const timestamp = nowIso();
  return {
    id: `note-${Date.now()}`,
    title: input.title,
    content: input.content,
    category: input.category,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export async function updateNote(
  id: string,
  input: NoteInput,
): Promise<NoteInput & { id: string; updatedAt: string }> {
  return { id, ...input, updatedAt: nowIso() };
}

export async function deleteNote(id: string): Promise<{ id: string }> {
  return { id };
}

const SAMPLE_NOTES: Note[] = [
  {
    id: "note-year-intention",
    title: "My intention for this year",
    content:
      "Less rushing, more noticing. I want the year to feel spacious — fewer commitments, kept with care, and more mornings that start slowly with coffee and a page of journaling before the day takes over.",
    category: "Reflection",
    createdAt: "2026-01-02T08:30:00.000Z",
    updatedAt: "2026-01-02T08:30:00.000Z",
  },
  {
    id: "note-books-2026",
    title: "Books I want to read this year",
    content:
      "A gentle reading list to dip into: a novel by Elena Ferrante, a short book of essays on attention, something about Japanese gardens, and one classic I keep meaning to finish. No pressure to finish them all.",
    category: "Ideas",
    createdAt: "2026-01-05T19:10:00.000Z",
    updatedAt: "2026-02-11T07:45:00.000Z",
  },
  {
    id: "note-sunday-ritual",
    title: "Sunday evening ritual",
    content:
      "Tea, a tidy desk, and ten minutes with next week's calendar. Write down the three things that matter most, leave the rest as maybes, and close the notebook before dinner.",
    category: "Plans",
    createdAt: "2026-02-18T18:00:00.000Z",
    updatedAt: "2026-02-18T18:00:00.000Z",
  },
  {
    id: "note-piano-notes",
    title: "Things I'm noticing in piano practice",
    content:
      "Slow practice actually works. The tricky passage in bar 12 finally settled when I practised hands separately for a week. Next: record myself once a month to hear progress I can't feel in the moment.",
    category: "Learning",
    createdAt: "2026-03-03T20:15:00.000Z",
    updatedAt: "2026-04-27T21:05:00.000Z",
  },
  {
    id: "note-small-wins",
    title: "Small wins worth remembering",
    content:
      "Cooked three new recipes this month. Kept the morning walk streak alive through a rainy week. Said no to a project that would have crowded out the autumn — and felt lighter for it.",
    category: "Reflection",
    createdAt: "2026-05-09T09:20:00.000Z",
    updatedAt: "2026-05-09T09:20:00.000Z",
  },
  {
    id: "note-gift-ideas",
    title: "Gift ideas for family",
    content:
      "For Mum: the ceramics book we talked about, or tickets to the winter exhibition. For Dad: good tea and a long lunch somewhere quiet. Keep it simple and thoughtful.",
    category: "",
    createdAt: "2026-09-14T13:40:00.000Z",
    updatedAt: "2026-11-02T12:00:00.000Z",
  },
];
