import { useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import type { SectionId } from "./components/layout/navigation";
import DashboardPage from "./pages/DashboardPage";
import GoalsPage from "./pages/GoalsPage";
import TasksPage from "./pages/TasksPage";
import HabitsPage from "./pages/HabitsPage";
import CalendarPage from "./pages/CalendarPage";
import NotesPage from "./pages/NotesPage";

function App() {
  const [section, setSection] = useState<SectionId>("dashboard");

  return (
    <AppLayout active={section} onNavigate={setSection}>
      {section === "dashboard" && <DashboardPage />}
      {section === "goals" && <GoalsPage />}
      {section === "tasks" && <TasksPage />}
      {section === "habits" && <HabitsPage />}
      {section === "calendar" && <CalendarPage />}
      {section === "notes" && <NotesPage />}
    </AppLayout>
  );
}

export default App;
