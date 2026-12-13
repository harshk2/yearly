import { useEffect, useMemo, useState } from "react";
import {
  checkInHabit,
  computeStreak,
  createHabit,
  deleteHabit,
  getHabits,
  isCheckedInOn,
  todayIsoDate,
  toIsoDate,
  updateHabit,
  type Habit,
  type HabitInput,
} from "../api/habits";
import DeleteHabitDialog from "../components/habits/DeleteHabitDialog";
import HabitCard from "../components/habits/HabitCard";
import HabitFormModal from "../components/habits/HabitFormModal";

/**
 * Habits page: recurring routines with gentle daily check-ins.
 * All data flows through src/api/habits.ts so it can later call Express/MongoDB.
 */
function HabitsPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<Habit | null>(null);

  const today = todayIsoDate();

  useEffect(() => {
    let cancelled = false;
    getHabits().then((loaded) => {
      if (!cancelled) setHabits(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => {
    const list = habits ?? [];
    return {
      total: list.length,
      doneToday: list.filter((habit) => isCheckedInOn(habit, today)).length,
    };
  }, [habits, today]);

  function openAdd() {
    setEditingHabit(null);
    setFormOpen(true);
  }

  function openEdit(habit: Habit) {
    setEditingHabit(habit);
    setFormOpen(true);
  }

  async function handleSubmit(values: HabitInput) {
    if (editingHabit) {
      await updateHabit(editingHabit.id, values);
      setHabits((current) =>
        (current ?? []).map((habit) =>
          habit.id === editingHabit.id
            ? {
                ...habit,
                title: values.title,
                description: values.description,
                frequency: {
                  kind: values.frequency.kind,
                  weekdays: [...values.frequency.weekdays],
                },
                streakDays: computeStreak(values.frequency, habit.completions, today),
              }
            : habit,
        ),
      );
    } else {
      const created = await createHabit(values);
      setHabits((current) => [created, ...(current ?? [])]);
    }
    setFormOpen(false);
    setEditingHabit(null);
  }

  async function handleToggleToday(habit: Habit, checked: boolean) {
    await checkInHabit(habit.id, today, checked);
    setHabits((current) =>
      (current ?? []).map((item) => {
        if (item.id !== habit.id) return item;
        const completions = checked
          ? [...new Set([...item.completions, today])].sort()
          : item.completions.filter((date) => date !== today);
        return {
          ...item,
          completions,
          streakDays: computeStreak(item.frequency, completions, today),
        };
      }),
    );
  }

  async function handleDeleteConfirm(habit: Habit) {
    await deleteHabit(habit.id);
    setHabits((current) => (current ?? []).filter((item) => item.id !== habit.id));
    setDeletingHabit(null);
  }

  return (
    <section className="page habits-page" aria-labelledby="habits-title">
      <div className="page__head goals-page__head">
        <div>
          <p className="page__eyebrow">Little and often</p>
          <h1 id="habits-title" className="page__title">
            Habits
          </h1>
          <p className="page__tagline">
            Gentle routines, checked in day by day. Small steps, repeated,
            quietly add up.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={openAdd}>
          + Add habit
        </button>
      </div>

      <div className="goals-summary" role="list" aria-label="Habit summary">
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.total}</span>
          <span className="goals-summary__label">Total habits</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">
            {summary.doneToday} of {summary.total}
          </span>
          <span className="goals-summary__label">Done today</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">
            {toIsoDate(new Date()).slice(5)}
          </span>
          <span className="goals-summary__label">Today</span>
        </div>
      </div>

      {habits === null ? (
        <div className="card card--empty" role="status" aria-live="polite">
          <p className="card__text">Loading your habits…</p>
        </div>
      ) : habits.length === 0 ? (
        <div className="card card--empty">
          <h2 className="card__title">No habits yet</h2>
          <p className="card__text">
            Start with one small, kind routine. You can check it in each
            day and watch the streak grow quietly.
          </p>
          <button
            type="button"
            className="button button--primary goals-empty__action"
            onClick={openAdd}
          >
            + Add habit
          </button>
        </div>
      ) : (
        <div className="habit-grid">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              today={today}
              onToggleToday={handleToggleToday}
              onEdit={openEdit}
              onDelete={setDeletingHabit}
            />
          ))}
        </div>
      )}

      <HabitFormModal
        open={formOpen}
        habit={editingHabit}
        onClose={() => {
          setFormOpen(false);
          setEditingHabit(null);
        }}
        onSubmit={handleSubmit}
      />
      <DeleteHabitDialog
        habit={deletingHabit}
        onCancel={() => setDeletingHabit(null)}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

export default HabitsPage;
