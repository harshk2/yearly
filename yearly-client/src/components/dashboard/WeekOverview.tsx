import type { WeekDay } from "../../api/dashboard";
import SectionCard from "../ui/SectionCard";

interface WeekOverviewProps {
  week: WeekDay[];
}

/** Compact strip: one column per day, a calm bar showing tasks completed. */
function WeekOverview({ week }: WeekOverviewProps) {
  return (
    <SectionCard title="This week">
      <div className="week-strip" role="list" aria-label="Tasks completed per day">
        {week.map((day) => {
          const pct =
            day.tasksTotal > 0
              ? Math.round((day.tasksDone / day.tasksTotal) * 100)
              : 0;
          const label = `${day.day} ${day.date}: ${day.tasksDone} of ${day.tasksTotal} tasks done`;

          return (
            <div
              key={`${day.day}-${day.date}`}
              role="listitem"
              className={
                day.isToday
                  ? "week-day week-day--today"
                  : day.isPast
                    ? "week-day week-day--past"
                    : "week-day"
              }
              aria-label={label}
              title={label}
            >
              <span className="week-day__name">{day.day}</span>
              <span className="week-day__date">{day.date}</span>
              <span className="week-day__track" aria-hidden="true">
                <span
                  className="week-day__fill"
                  style={{ height: `${pct}%` }}
                />
              </span>
              <span className="week-day__count">
                {day.tasksDone}/{day.tasksTotal}
              </span>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

export default WeekOverview;
