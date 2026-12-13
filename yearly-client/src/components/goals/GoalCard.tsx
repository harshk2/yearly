import { useState } from "react";
import type { Goal } from "../../api/goals";
import ProgressBar from "../ui/ProgressBar";
import GoalStatusBadge from "./GoalStatusBadge";

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
  onProgressChange: (goal: Goal, progress: number) => void;
}

function formatTargetDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * One goal card: title, description, category, target date, status,
 * a sage progress bar and a small slider to update progress.
 */
function GoalCard({ goal, onEdit, onDelete, onProgressChange }: GoalCardProps) {
  const [sliderValue, setSliderValue] = useState(goal.progress);
  const progressId = `goal-progress-${goal.id}`;

  return (
    <article className="card goal-card" aria-labelledby={`goal-title-${goal.id}`}>
      <header className="goal-card__head">
        <div className="goal-card__heading">
          <span className="goal-card__category">{goal.category}</span>
          <h3 id={`goal-title-${goal.id}`} className="goal-card__title">
            {goal.title}
          </h3>
        </div>
        <GoalStatusBadge status={goal.status} />
      </header>

      {goal.description ? (
        <p className="goal-card__description">{goal.description}</p>
      ) : null}

      <dl className="goal-card__meta">
        <div>
          <dt>Target date</dt>
          <dd>{formatTargetDate(goal.targetDate)}</dd>
        </div>
      </dl>

      <div className="goal-card__progress-row">
        <span className="goal-card__progress-label">Progress</span>
        <span className="goal-card__progress-value">{goal.progress}%</span>
      </div>
      <ProgressBar
        value={goal.progress}
        label={`${goal.title}: ${goal.progress}% complete`}
      />

      <div className="goal-card__editor">
        <label htmlFor={progressId} className="goal-card__editor-label">
          Update progress
        </label>
        <input
          id={progressId}
          className="goal-card__slider"
          type="range"
          min={0}
          max={100}
          step={5}
          value={sliderValue}
          aria-valuetext={`${goal.progress}% complete`}
          onChange={(event) => setSliderValue(Number(event.target.value))}
          onPointerUp={() => onProgressChange(goal, sliderValue)}
          onKeyUp={() => onProgressChange(goal, sliderValue)}
        />
        <span className="goal-card__slider-value">{sliderValue}%</span>
      </div>

      <footer className="goal-card__actions">
        <button
          type="button"
          className="text-button"
          onClick={() => onEdit(goal)}
          aria-label={`Edit ${goal.title}`}
        >
          Edit
        </button>
        <button
          type="button"
          className="text-button text-button--danger"
          onClick={() => onDelete(goal)}
          aria-label={`Delete ${goal.title}`}
        >
          Delete
        </button>
      </footer>
    </article>
  );
}

export default GoalCard;
