import type { YearlyOverview as YearlyOverviewData } from "../../api/dashboard";
import ProgressBar from "../ui/ProgressBar";
import SectionCard from "../ui/SectionCard";

interface YearlyOverviewProps {
  overview: YearlyOverviewData;
}

function YearlyOverview({ overview }: YearlyOverviewProps) {
  return (
    <SectionCard
      title={`Your year in ${overview.yearLabel}`}
      meta={`${overview.daysRemaining} days remaining`}
    >
      <div className="year-progress">
        <div className="year-progress__row">
          <span className="year-progress__label">Year progress</span>
          <span className="year-progress__value">
            {Math.round(overview.yearProgress)}%
          </span>
        </div>
        <ProgressBar
          value={overview.yearProgress}
          label={`${Math.round(overview.yearProgress)}% of ${overview.yearLabel} complete`}
        />
        <p className="year-progress__note">
          {overview.activeGoalsCount} active goals ·{" "}
          {overview.completedTasksThisWeek} tasks completed this week
        </p>
      </div>

      <ul className="goal-list">
        {overview.goals.map((goal) => (
          <li key={goal.id} className="goal-item">
            <span className="goal-item__title">{goal.title}</span>
            <ProgressBar
              value={goal.progress}
              label={`${goal.title}: ${goal.progress}% complete`}
            />
            <span className="goal-item__pct">{goal.progress}%</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export default YearlyOverview;
