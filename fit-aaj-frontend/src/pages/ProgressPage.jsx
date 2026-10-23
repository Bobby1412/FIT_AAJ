import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { getStoredUser, requestJson } from "../utils/api";
import "./ProgressPage.css";
import "./ProgressExperience.css";

const ProgressPage = () => {
  const [user] = useState(getStoredUser);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    Promise.all([
      requestJson(`/api/dashboard/${user.id}`),
      requestJson(`/api/exercises/user/${user.id}`),
      requestJson(`/api/diet/user/${user.id}`)
    ])
      .then(([dailyEntries, exercises, meals]) => {
        const byDate = new Map();
        const getDay = (date) => {
          if (!byDate.has(date)) byDate.set(date, { date, steps: 0, water: 0, exerciseMinutes: 0, exerciseCalories: 0, foodCalories: 0 });
          return byDate.get(date);
        };
        dailyEntries.forEach((entry) => {
          const day = getDay(entry.date);
          day.steps += entry.steps || 0;
          day.water += entry.waterMl || 0;
          day.exerciseMinutes += entry.exerciseMinutes || 0;
        });
        exercises.forEach((entry) => {
          const day = getDay(entry.date);
          day.exerciseMinutes += entry.duration || 0;
          day.exerciseCalories += entry.caloriesBurned || 0;
        });
        meals.forEach((entry) => {
          getDay(entry.date).foodCalories += entry.calories || 0;
        });
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - 6);
        const firstDate = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, "0")}-${String(weekStart.getDate()).padStart(2, "0")}`;
        setRecords([...byDate.values()].filter((day) => day.date >= firstDate).sort((a, b) => a.date.localeCompare(b.date)).map((day) => ({
          ...day,
          label: new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })
        })));
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [user]);

  const totals = records.reduce((summary, day) => ({
    steps: summary.steps + day.steps,
    exerciseMinutes: summary.exerciseMinutes + day.exerciseMinutes,
    foodCalories: summary.foodCalories + day.foodCalories
  }), { steps: 0, exerciseMinutes: 0, foodCalories: 0 });

  return (
    <div className="progress-page">
      <div className="progress-heading">
        <div><span className="eyebrow">CONSISTENCY OVER PERFECTION</span><h1>Your progress</h1><p>A look at the habits you’ve been building.</p></div>
        <Link to="/dashboard" className="progress-back">← Dashboard</Link>
      </div>

      {!user ? (
        <section className="progress-empty"><h2>Your story starts with a check-in.</h2><p>Sign in to see your activity, workouts, and meals come together.</p><Link to="/login">Sign in to continue</Link></section>
      ) : loading ? <p className="progress-message">Loading your progress…</p> : error ? (
        <p className="progress-message is-error" role="alert">We couldn’t load your progress: {error}</p>
      ) : records.length === 0 ? (
        <section className="progress-empty"><h2>Your progress will show up here.</h2><p>Log your first activity, workout, or meal and your weekly overview will appear here.</p><Link to="/dashboard">Log today’s activity</Link></section>
      ) : (
        <>
          <section className="progress-stats">
            <article><span>Steps logged</span><strong>{totals.steps.toLocaleString()}</strong><small>across {records.length} active days</small></article>
            <article><span>Exercise time</span><strong>{totals.exerciseMinutes.toLocaleString()} <small>min</small></strong><small>from check-ins and workouts</small></article>
            <article><span>Food logged</span><strong>{totals.foodCalories.toLocaleString()} <small>kcal</small></strong><small>meals recorded this week</small></article>
          </section>
          <section className="chart-container">
            <div><span className="eyebrow">MOVEMENT</span><h2>Steps & active minutes</h2></div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={records} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
                <defs><linearGradient id="stepsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#98f09c" stopOpacity={0.35} /><stop offset="100%" stopColor="#98f09c" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid stroke="#e8ede7" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="steps" name="Steps" stroke="#468d52" fill="url(#stepsFill)" strokeWidth={3} />
                <Area type="monotone" dataKey="exerciseMinutes" name="Active minutes" stroke="#e09956" fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </section>
          <section className="chart-container">
            <div><span className="eyebrow">NOURISHMENT</span><h2>Calories from meals</h2></div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={records} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#e8ede7" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="foodCalories" name="Calories" fill="#e09956" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </>
      )}
    </div>
  );
};

export default ProgressPage;
