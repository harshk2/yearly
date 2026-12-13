import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "../api/client";
import { getTasks, sortTasksByDueDate, todayIsoDate, type Task } from "../api/tasks";
import CalendarGrid from "../components/calendar/CalendarGrid";
import SelectedDatePanel from "../components/calendar/SelectedDatePanel";
import {
  addMonths,
  buildMonthGrid,
  formatMonthTitle,
  parseIsoDate,
} from "../utils/calendar";

/**
 * Calendar page: a month view over the same task list used by the Tasks
 * page. Selecting a day shows its tasks in the side panel; navigation
 * is read-only — task creation/editing stays on the Tasks page.
 */
function CalendarPage() {
  const today = todayIsoDate();
  const todayDate = parseIsoDate(today);

  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewDate, setViewDate] = useState({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  });

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    getTasks()
      .then((loaded) => {
        if (!cancelled) setTasks(loaded);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getApiErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  /** ISO date → how many tasks are due that day (drives the dots). */
  const taskCountsByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const task of tasks ?? []) {
      counts[task.dueDate] = (counts[task.dueDate] ?? 0) + 1;
    }
    return counts;
  }, [tasks]);

  const monthDays = useMemo(
    () => buildMonthGrid(viewDate.year, viewDate.month),
    [viewDate],
  );

  const selectedTasks = useMemo(
    () =>
      sortTasksByDueDate(
        (tasks ?? []).filter((task) => task.dueDate === selectedDate),
      ),
    [tasks, selectedDate],
  );

  const summary = useMemo(() => {
    const list = tasks ?? [];
    const scheduledDays = new Set(list.map((task) => task.dueDate)).size;
    const thisMonth = list.filter((task) => {
      const due = parseIsoDate(task.dueDate);
      return (
        due.getFullYear() === viewDate.year && due.getMonth() === viewDate.month
      );
    }).length;
    return { total: list.length, scheduledDays, thisMonth };
  }, [tasks, viewDate]);

  function goToMonth(delta: number) {
    setViewDate((current) => addMonths(current.year, current.month, delta));
  }

  function goToToday() {
    setViewDate({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setSelectedDate(today);
  }

  function handleSelectDate(isoDate: string) {
    setSelectedDate(isoDate);
    // Keep the grid in sync when a muted adjacent-month day is tapped.
    const picked = parseIsoDate(isoDate);
    if (
      picked.getFullYear() !== viewDate.year ||
      picked.getMonth() !== viewDate.month
    ) {
      setViewDate({ year: picked.getFullYear(), month: picked.getMonth() });
    }
  }

  const isViewingCurrentMonth =
    viewDate.year === todayDate.getFullYear() &&
    viewDate.month === todayDate.getMonth();

  return (
    <section className="page calendar-page" aria-labelledby="calendar-title">
      <div className="page__head goals-page__head">
        <div>
          <p className="page__eyebrow">Month by month</p>
          <h1 id="calendar-title" className="page__title">
            Calendar
          </h1>
          <p className="page__tagline">
            Your year at a glance — pick a day to see what is scheduled,
            and drift back to today whenever you like.
          </p>
        </div>
        <button
          type="button"
          className="button button--ghost"
          onClick={goToToday}
          disabled={isViewingCurrentMonth && selectedDate === today}
          aria-label="Go back to today"
        >
          ← Today
        </button>
      </div>

      <div className="goals-summary" role="list" aria-label="Calendar summary">
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.thisMonth}</span>
          <span className="goals-summary__label">Tasks this month</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.scheduledDays}</span>
          <span className="goals-summary__label">Days with tasks</span>
        </div>
        <div className="goals-summary__item" role="listitem">
          <span className="goals-summary__value">{summary.total}</span>
          <span className="goals-summary__label">Total tasks</span>
        </div>
      </div>

      {loadError ? (
        <div className="card card--empty" role="alert">
          <h2 className="card__title">Couldn&apos;t load calendar tasks</h2>
          <p className="card__text">{loadError}</p>
          <button
            type="button"
            className="button button--primary goals-empty__action"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : (
            <div className="calendar-layout">
              <section className="card calendar-card" aria-label="Month view">
                <header className="calendar-card__head">
                  <div className="calendar-card__nav">
                    <button
                      type="button"
                      className="icon-button calendar-nav-button"
                      onClick={() => goToMonth(-1)}
                      aria-label="Previous month"
                    >
                      ‹
                    </button>
                    <h2 className="calendar-card__title" aria-live="polite">
                      {formatMonthTitle(viewDate.year, viewDate.month)}
                    </h2>
                    <button
                      type="button"
                      className="icon-button calendar-nav-button"
                      onClick={() => goToMonth(1)}
                      aria-label="Next month"
                    >
                      ›
                    </button>
                  </div>
                  <span className="section-card__meta" aria-live="polite">
                    {tasks === null
                      ? "Loading…"
                      : `${summary.thisMonth} ${summary.thisMonth === 1 ? "task" : "tasks"} scheduled`}
                  </span>
                </header>

                <CalendarGrid
                  days={monthDays}
                  today={today}
                  selectedDate={selectedDate}
                  taskCountsByDate={taskCountsByDate}
                  onSelectDate={handleSelectDate}
                />

                <p className="calendar-legend">
                  <span className="calendar-day__dot" aria-hidden="true" /> = tasks
                  scheduled that day
                </p>
              </section>

              <SelectedDatePanel
                date={selectedDate}
                today={today}
                tasks={selectedTasks}
                loading={tasks === null}
              />
            </div>
      )}
    </section>
  );
}

export default CalendarPage;
