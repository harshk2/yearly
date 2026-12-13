import { getLast7Days, type Habit } from "../../api/habits";

interface WeekDotsProps {
  habit: Habit;
  today: string;
}

/**
 * Quiet last-7-days view: one sage dot per completed day, a ringed dot
 * for today, and a tiny day label under each dot. Purely presentational.
 */
function WeekDots({ habit, today }: WeekDotsProps) {
  const days = getLast7Days(habit, today);
  const doneCount = days.filter((day) => day.done).length;

  return (
    <div>
      <div className="week-dots" role="img" aria-label={`Completed ${doneCount} of the last 7 days`}>
        {days.map((day) => (
          <span key={day.isoDate} className="week-dots__day">
            <span
              className={
                day.done
                  ? day.isToday
                    ? "week-dot week-dot--done week-dot--today"
                    : "week-dot week-dot--done"
                  : day.isToday
                    ? "week-dot week-dot--today"
                    : "week-dot"
              }
              aria-hidden="true"
            />
            <span className="week-dots__label" aria-hidden="true">
              {day.label}
            </span>
          </span>
        ))}
      </div>
      <p className="sr-only">
        {days
          .map((day) => `${day.label} ${day.done ? "done" : "not done"}`)
          .join(", ")}
      </p>
    </div>
  );
}

export default WeekDots;
