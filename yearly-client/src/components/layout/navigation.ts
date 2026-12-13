export type SectionId =
  | "dashboard"
  | "goals"
  | "tasks"
  | "habits"
  | "calendar"
  | "notes";

export interface Section {
  id: SectionId;
  label: string;
  tagline: string;
  panelTitle: string;
  panelText: string;
}

export const SECTIONS: Section[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    tagline: "A calm overview of your year, and where to focus today.",
    panelTitle: "Your day will live here",
    panelText:
      "Today's focus, upcoming tasks and habit check-ins will appear here once those pages are built.",
  },
  {
    id: "goals",
    label: "Goals",
    tagline: "The bigger things you want this year to be about.",
    panelTitle: "No goals yet",
    panelText:
      "When you add your first yearly goal, it will appear here with space to plan the steps beneath it.",
  },
  {
    id: "tasks",
    label: "Tasks",
    tagline: "Small daily actions that move your goals forward.",
    panelTitle: "Nothing scheduled yet",
    panelText:
      "Daily and upcoming tasks for each goal will live here, one calm list at a time.",
  },
  {
    id: "habits",
    label: "Habits",
    tagline: "Gentle routines, checked in day by day.",
    panelTitle: "No habits yet",
    panelText:
      "Add a habit and you'll be able to check in each day and watch your streak grow quietly.",
  },
  {
    id: "calendar",
    label: "Calendar",
    tagline: "Your year, seen month by month.",
    panelTitle: "Your calendar is coming",
    panelText:
      "Goals, tasks and habits will come together here in a simple month view.",
  },
  {
    id: "notes",
    label: "Notes",
    tagline: "Reflections, ideas and anything worth keeping.",
    panelTitle: "No notes yet",
    panelText:
      "Jot down a thought linked to a goal, or simply keep a note for yourself — it will live here.",
  },
];
