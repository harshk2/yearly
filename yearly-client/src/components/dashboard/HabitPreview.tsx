import { useState } from "react";
import type { HabitPreview as HabitPreviewData } from "../../api/dashboard";
import SectionCard from "../ui/SectionCard";

interface HabitPreviewProps {
  habits: HabitPreviewData[];
}

/** Quiet habit preview: streak, last-7-days dots, and a calm today check-in. */
function HabitPreview({ habits: initialHabits }: HabitPreviewProps) {
  const [habits, setHabits] = useState(initialHabits);

  function toggleToday(id: string) {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;

        const checked = !habit.checkedToday;
        const last7Days = [...habit.last7Days];
        last7Days[last7Days.length - 1] = checked;

        return {
          ...habit,
          checkedToday: checked,
          last7Days,
          streakDays: checked
            ? habit.streakDays + 1
            : Math.max(0, habit.streakDays - 1),
        };
      }),
    );
  }

  return (
    <SectionCard title="Habits" meta="Last 7 days">
      {habits.length === 0 ? (
        <p className="empty-note">No habits yet. Add one from the Habits page.</p>
      ) : (
        <ul className="habit-list">
          {habits.map((habit) => (
            <li key={habit.id} className="habit-item">
              <span className="habit-item__title">{habit.title}</span>

              <span className="habit-item__dots" aria-hidden="true">
                {habit.last7Days.map((done, index) => (
                  <span
                    key={index}
                    className={
                      done ? "habit-dot habit-dot--done" : "habit-dot"
                    }
                  />
                ))}
              </span>

              <span className="habit-item__streak">
                {habit.streakDays}-day streak
              </span>

              <button
                type="button"
                className={
                  habit.checkedToday
                    ? "habit-check habit-check--done"
                    : "habit-check"
                }
                aria-pressed={habit.checkedToday}
                onClick={() => toggleToday(habit.id)}
              >
                {habit.checkedToday ? "Done today" : "Check in"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default HabitPreview;
