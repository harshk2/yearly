import { useEffect, useMemo, useState } from "react";
import {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
  updateGoalProgress,
  type Goal,
  type GoalInput,
  type GoalStatus,
} from "../api/goals";
import DeleteGoalDialog from "../components/goals/DeleteGoalDialog";
import GoalCard from "../components/goals/GoalCard";
import GoalFormModal from "../components/goals/GoalFormModal";

type GoalFilter = "all" | GoalStatus;

const FILTERS: { id: GoalFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "in_progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "not_started", label: "Not Started" },
];

function GoalsPage() {
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [filter, setFilter] = useState<GoalFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);

  useEffect(() => {
    let cancelled = false;
    getGoals().then((loaded) => {
      if (!cancelled) setGoals(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleGoals = useMemo(() => {
    if (!goals) return [];
    return filter === "all"
      ? goals
      : goals.filter((goal) => goal.status === filter);
  }, [goals, filter]);

  const summary = useMemo(() => {
    const list = goals ?? [];
    return {
      total: list.length,
      completed: list.filter((goal) => goal.status === "completed").length,
      inProgress: list.filter((goal) => goal.status === "in_progress").length,
    };
  }, [goals]);

  function openAdd() {
    setEditingGoal(null);
    setFormOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    setFormOpen(true);
  }

  async function handleSubmit(values: GoalInput) {
    if (editingGoal) {
      await updateGoal(editingGoal.id, values);
      setGoals((current) =>
        (current ?? []).map((goal) =>
          goal.id === editingGoal.id ? { ...goal, ...values } : goal,
        ),
      );
    } else {
      const created = await createGoal(values);
      setGoals((current) => [created, ...(current ?? [])]);
    }
    setFormOpen(false);
    setEditingGoal(null);
  }

  async function handleProgressChange(goal: Goal, progress: number) {
    const result = await updateGoalProgress(goal.id, progress);
    setGoals((current) =>
      (current ?? []).map((item) =>
        item.id === result.id
          ? { ...item, progress: result.progress, status: result.status }
          : item,
      ),
    );
  }

  async function handleDeleteConfirm(goal: Goal) {
    await deleteGoal(goal.id);
    setGoals((current) => (current ?? []).filter((item) => item.id !== goal.id));
    setDeletingGoal(null);
  }

  return (
    <section className="page goals-page" aria-labelledby="goals-title">
      <div className="page__head goals-page__head">
        <div>
          <p className="page__eyebrow">Your year ahead</p>
          <h1 id="goals-title" className="page__title">
            Goals
          </h1>
          <p className="page__tagline">
            The bigger things you want this year to be about — kept small,
            clear, and moving gently forward.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={openAdd}>
          + Add goal
        </button>
      </div>

      <div className="goals-summary" role="list" aria-label="Goal summary">
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.total}</span>
          <span className="goals-summary__label">Total goals</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.completed}</span>
          <span className="goals-summary__label">Completed</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.inProgress}</span>
          <span className="goals-summary__label">In progress</span>
        </div>
      </div>

      <div className="goals-toolbar">
        <div className="filter-pills" role="group" aria-label="Filter goals">
          {FILTERS.map((item) => {
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={
                  isActive ? "filter-pill filter-pill--active" : "filter-pill"
                }
                aria-pressed={isActive}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="goals-toolbar__count" aria-live="polite">
          {goals === null
            ? "Loading…"
            : `${visibleGoals.length} ${visibleGoals.length === 1 ? "goal" : "goals"}`}
        </span>
      </div>

      {goals === null ? (
        <div className="card card--empty" role="status" aria-live="polite">
          <p className="card__text">Loading your goals…</p>
        </div>
      ) : visibleGoals.length === 0 ? (
        <div className="card card--empty">
          <h2 className="card__title">
            {goals.length === 0 ? "No goals yet" : "Nothing here"}
          </h2>
          <p className="card__text">
            {goals.length === 0
              ? "Start with one small, kind goal — you can always adjust it later."
              : "No goals match this filter yet. Try another view, or add a new goal."}
          </p>
          <button type="button" className="button button--primary goals-empty__action" onClick={openAdd}>
            + Add goal
          </button>
        </div>
      ) : (
        <div className="goal-grid">
          {visibleGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={openEdit}
              onDelete={setDeletingGoal}
              onProgressChange={handleProgressChange}
            />
          ))}
        </div>
      )}

      <GoalFormModal
        open={formOpen}
        goal={editingGoal}
        onClose={() => {
          setFormOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleSubmit}
      />
      <DeleteGoalDialog
        goal={deletingGoal}
        onCancel={() => setDeletingGoal(null)}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

export default GoalsPage;
