import { useEffect, useState } from "react";
import { getDashboardData, type DashboardData } from "../api/dashboard";
import { getApiErrorMessage } from "../api/client";
import { checkInHabit, todayIsoDate } from "../api/habits";
import { updateTaskCompleted } from "../api/tasks";
import ActiveGoals from "../components/dashboard/ActiveGoals";
import HabitPreview from "../components/dashboard/HabitPreview";
import TodayTasks from "../components/dashboard/TodayTasks";
import WeekOverview from "../components/dashboard/WeekOverview";
import YearlyOverview from "../components/dashboard/YearlyOverview";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const now = new Date();

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    getDashboardData()
      .then((dashboard) => {
        if (!cancelled) setData(dashboard);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getApiErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  async function toggleTask(id: string) {
    const task = data?.todayTasks.find((item) => item.id === id);
    if (!task) return;
    setSaving(true);
    setActionError(null);
    try {
      await updateTaskCompleted(id, !task.completed);
      setData(await getDashboardData());
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function toggleHabit(id: string, checked: boolean) {
    setSaving(true);
    setActionError(null);
    try {
      await checkInHabit(id, todayIsoDate(), checked);
      setData(await getDashboardData());
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const dateLabel = `${DAY_NAMES[now.getDay()]}, ${now.getDate()} ${now.toLocaleString(
    "en-US",
    { month: "long" },
  )} ${now.getFullYear()}`;

  return (
    <section className="page dashboard" aria-labelledby="dashboard-title">
      <div className="page__head dashboard__head">
        <p className="page__eyebrow">{dateLabel}</p>
        <h1 id="dashboard-title" className="page__title">
          {greetingForHour(now.getHours())}
          {data?.greetingName ? `, ${data.greetingName}` : ""}.
        </h1>
        <p className="page__tagline">
          Here&apos;s a calm look at your year, your week, and what today holds.
        </p>
      </div>

      {data ? (
        <div className="dashboard__stack">
          {actionError ? (
            <div className="card card--empty" role="alert">
              <p className="card__text">{actionError}</p>
            </div>
          ) : null}
          <YearlyOverview overview={data.overview} />
          <TodayTasks
            tasks={data.todayTasks}
            onToggle={toggleTask}
            disabled={saving}
          />
          <ActiveGoals goals={data.overview.goals} />
          <WeekOverview week={data.week} />
          <HabitPreview
            habits={data.habits}
            onToggle={toggleHabit}
            disabled={saving}
          />
        </div>
      ) : loadError ? (
        <div className="card card--empty" role="alert">
          <h2 className="card__title">Couldn&apos;t load your dashboard</h2>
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
        <div className="card card--empty" role="status" aria-live="polite">
          <p className="card__text">Loading your dashboard…</p>
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
