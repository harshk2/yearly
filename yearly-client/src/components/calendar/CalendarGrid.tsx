import {
  WEEKDAY_HEADERS,
  type CalendarDay,
} from "../../utils/calendar";

interface CalendarGridProps {
  days: CalendarDay[];
  today: string;
  selectedDate: string;
  /** Map of ISO date → number of tasks due that day. */
  taskCountsByDate: Record<string, number>;
  onSelectDate: (isoDate: string) => void;
}

/**
 * Month grid: weekday headers plus one button per day. Days with tasks
 * get a small sage dot (or count when there are several), today is filled
 * sage, and the selected day is ringed. Adjacent-month days are muted.
 */
function CalendarGrid({
  days,
  today,
  selectedDate,
  taskCountsByDate,
  onSelectDate,
}: CalendarGridProps) {
  return (
    <div className="calendar-grid-wrap">
      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAY_HEADERS.map((label) => (
          <span key={label} className="calendar-weekday">
            {label}
          </span>
        ))}
      </div>

      <div className="calendar-grid" role="grid" aria-label="Calendar days">
        {days.map((day) => {
          const isToday = day.isoDate === today;
          const isSelected = day.isoDate === selectedDate;
          const taskCount = taskCountsByDate[day.isoDate] ?? 0;

          const classNames = [
            "calendar-day",
            day.inMonth ? "" : "calendar-day--outside",
            isToday ? "calendar-day--today" : "",
            isSelected ? "calendar-day--selected" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={day.isoDate}
              type="button"
              role="gridcell"
              className={classNames}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={
                isToday
                  ? `Today, ${day.isoDate}`
                  : `${day.isoDate}${taskCount ? `, ${taskCount} task${taskCount === 1 ? "" : "s"}` : ""}`
              }
              onClick={() => onSelectDate(day.isoDate)}
            >
              <span className="calendar-day__number">{day.dateNumber}</span>
              {taskCount > 0 ? (
                <span className="calendar-day__indicator" aria-hidden="true">
                  <span className="calendar-day__dot" />
                  {taskCount > 1 ? (
                    <span className="calendar-day__count">{taskCount}</span>
                  ) : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CalendarGrid;
