import type { GoalSummary } from "../../api/dashboard";
import ProgressBar from "../ui/ProgressBar";
import SectionCard from "../ui/SectionCard";

interface ActiveGoalsProps {
  goals: GoalSummary[];
}

/** A few active goals with thin progress bars — fuller list lives on Goals. */
function ActiveGoals({ goals }: ActiveGoalsProps) {
  return (
    <SectionCard
      title="Active goals"
      meta={`${goals.length} in progress`}
    >
      {goals.length === 0 ? (
        <p className="empty-note">No active goals yet. Start with one small, kind goal.</p>
      ) : (
        <ul className="active-goal-list">
          {goals.map((goal) => (
            <li key={goal.id} className="active-goal">
              <div className="active-goal__row">
                <span className="active-goal__title">{goal.title}</span>
                <span className="active-goal__pct">{goal.progress}%</span>
              </div>
              <ProgressBar
                value={goal.progress}
                label={`${goal.title}: ${goal.progress}% complete`}
              />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default ActiveGoals;
