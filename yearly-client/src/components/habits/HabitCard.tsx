import {
  describeFrequency,
  isCheckedInOn,
  type Habit,
} from "../../api/habits";
import WeekDots from "./WeekDots";

interface HabitCardProps {
  habit: Habit;
  today: string;
  onToggleToday: (habit: Habit, checked: boolean) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

/**
 * One habit card: name, optional description, frequency, current streak,
 * a last-7-days view and a gentle today check-in (toggle to undo).
 */
function HabitCard({ habit, today, onToggleToday, onEdit, onDelete }: HabitCardProps) {
  const checkedToday = isCheckedInOn(habit, today);

  return (
    <article className="card habit-card" aria-labelledby={`habit-title-${habit.id}`}>
      <header className="habit-card__head">
        <div className="habit-card__heading">
          <h3 id={`habit-title-${habit.id}`} className="habit-card__title">
            {habit.title}
          </h3>
          <p className="habit-card__frequency">{describeFrequency(habit.frequency)}</p>
        </div>
        <span className="habit-card__streak" aria-label={`Current streak: ${habit.streakDays} days`}>
          {habit.streakDays}-day streak
        </span>
      </header>

      {habit.description ? (
        <p className="habit-card__description">{habit.description}</p>
      ) : null}

      <div className="habit-card__week">
        <WeekDots habit={habit} today={today} />
      </div>

      <footer className="habit-card__foot">
        <button
          type="button"
          className={checkedToday ? "habit-check habit-check--done" : "habit-check"}
          aria-pressed={checkedToday}
          aria-label={`${checkedToday ? "Undo today's check-in for" : "Check in today for"} ${habit.title}`}
          onClick={() => onToggleToday(habit, !checkedToday)}
        >
          {checkedToday ? "Done today · tap to undo" : "Check in today"}
        </button>
        <span className="habit-card__actions">
          <button
            type="button"
            className="text-button"
            onClick={() => onEdit(habit)}
            aria-label={`Edit ${habit.title}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="text-button text-button--danger"
            onClick={() => onDelete(habit)}
            aria-label={`Delete ${habit.title}`}
          >
            Delete
          </button>
        </span>
      </footer>
    </article>
  );
}

export default HabitCard;
