import { useEffect, useState } from "react";
import { getDashboardData, type DashboardData } from "../api/dashboard";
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
  const now = new Date();

  useEffect(() => {
    let cancelled = false;
    getDashboardData().then((dashboard) => {
      if (!cancelled) setData(dashboard);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggleTask(id: string) {
    setData((current) =>
      current
        ? {
            ...current,
            todayTasks: current.todayTasks.map((task) =>
              task.id === id ? { ...task, completed: !task.completed } : task,
            ),
          }
        : current,
    );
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
          <YearlyOverview overview={data.overview} />
          <TodayTasks tasks={data.todayTasks} onToggle={toggleTask} />
          <ActiveGoals goals={data.overview.goals} />
          <WeekOverview week={data.week} />
          <HabitPreview habits={data.habits} />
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
