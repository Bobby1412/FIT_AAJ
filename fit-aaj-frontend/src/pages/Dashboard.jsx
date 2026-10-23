import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getLocalDate, getStoredUser, requestJson } from "../utils/api";
import ExerciseTracker from "../components/ExerciseTracker";
import DietTracker from "../components/DietTracker";
import ProgressReport from "../components/ProgressReport";
import GoalSetting from "../components/GoalSetting";
import "./Dashboard.css";
import "./DashboardExperience.css";

const Dashboard = () => {
  const [userData] = useState(getStoredUser);
  const [showEditModal, setShowEditModal] = useState(false);
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState({ message: "", error: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newEntry, setNewEntry] = useState({
    steps: 0,
    waterMl: 0,
    exerciseMinutes: 0,
    caloriesIntake: 0
  });

  useEffect(() => {
    if (!userData) {
      setLoading(false);
      return;
    }

    requestJson(`/api/dashboard/${userData.id}`)
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch((error) => setStatus({ message: error.message, error: true }))
      .finally(() => setLoading(false));
  }, [userData]);

  const handleOnboarding = (e) => {
    e.preventDefault();
    if (!userData) return;
    const payload = { 
      userId: userData.id,
      date: getLocalDate(),
      steps: Number(newEntry.steps),
      waterMl: Number(newEntry.waterMl),
      exerciseMinutes: Number(newEntry.exerciseMinutes),
      caloriesIntake: Number(newEntry.caloriesIntake)
    };
    setSaving(true);
    setStatus({ message: "", error: false });
    requestJson("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(() => requestJson(`/api/dashboard/${userData.id}`))
      .then((data) => {
        setEntries(Array.isArray(data) ? data : []);
        setStatus({ message: "Today’s activity has been saved.", error: false });
        setShowEditModal(false);
        setNewEntry({ steps: 0, waterMl: 0, exerciseMinutes: 0, caloriesIntake: 0 });
      })
      .catch((error) => setStatus({ message: error.message, error: true }))
      .finally(() => setSaving(false));
  };

  if (!userData) {
    return (
      <div className="dashboard-container">
        <section className="dashboard-welcome">
          <span className="eyebrow">YOUR HEALTH, YOUR MOMENTUM</span>
          <h1>A little better, every day.</h1>
          <p>Sign in to log your activity, build healthy habits, and see your progress add up.</p>
          <div className="welcome-actions">
            <Link className="dashboard-primary-link" to="/register">Create your account</Link>
            <Link className="dashboard-secondary-link" to="/login">I already have an account</Link>
          </div>
        </section>
        <div className="dashboard-grid">
          <Link to="/exercise"><ExerciseTracker /></Link>
          <Link to="/diet"><DietTracker /></Link>
          <Link to="/progress"><ProgressReport /></Link>
          <Link to="/goals"><GoalSetting /></Link>
        </div>
      </div>
    );
  }

  const today = getLocalDate();
  const todayEntry = entries.find((entry) => entry.date === today);
  const metrics = [
    { label: "Steps", value: todayEntry?.steps ?? 0, unit: "steps", icon: "👟" },
    { label: "Water", value: todayEntry?.waterMl ?? 0, unit: "ml", icon: "💧" },
    { label: "Exercise", value: todayEntry?.exerciseMinutes ?? 0, unit: "min", icon: "🏃" },
    { label: "Calories", value: todayEntry?.caloriesIntake ?? 0, unit: "kcal", icon: "🍊" }
  ];

  return (
    <div className="dashboard-container">
      <section className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR DAILY CHECK-IN</span>
          <h1>Welcome back, {userData.name || userData.email?.split("@")[0] || "there"}.</h1>
          <p>{new Date(`${today}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} · Small steps make a big difference.</p>
        </div>
        <button onClick={() => setShowEditModal(true)} className="edit-btn">＋ Log today</button>
      </section>
      {status.message && <p className={`dashboard-status ${status.error ? "is-error" : ""}`} role="status">{status.message}</p>}

      <section className="daily-summary" aria-label="Today's activity">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <span className="metric-icon" aria-hidden="true">{metric.icon}</span>
            <span className="metric-label">{metric.label}</span>
            <strong>{Number(metric.value).toLocaleString()} <small>{metric.unit}</small></strong>
          </article>
        ))}
      </section>

      {/* Create entry modal with input fields */}
      {showEditModal && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowEditModal(false);
        }}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="entry-title">
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setShowEditModal(false)}>×</button>
            <span className="eyebrow">DAILY CHECK-IN</span>
            <h2 id="entry-title">Log today’s activity</h2>
            <form className="onboarding-form" onSubmit={handleOnboarding}>
              <div className="form-group">
                <label htmlFor="steps">Steps:</label>
                <input
                  type="number"
                  id="steps"
                  value={newEntry.steps}
                  onChange={(e) => setNewEntry({...newEntry, steps: e.target.value})}
                  placeholder="Enter steps"
                  min="0"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="water">Water (ml):</label>
                <input
                  type="number"
                  id="water"
                  value={newEntry.waterMl}
                  onChange={(e) => setNewEntry({...newEntry, waterMl: e.target.value})}
                  placeholder="Enter water intake"
                  min="0"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="exercise">Exercise (minutes):</label>
                <input
                  type="number"
                  id="exercise"
                  value={newEntry.exerciseMinutes}
                  onChange={(e) => setNewEntry({...newEntry, exerciseMinutes: e.target.value})}
                  placeholder="Enter exercise minutes"
                  min="0"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="calories">Calories Intake:</label>
                <input
                  type="number"
                  id="calories"
                  value={newEntry.caloriesIntake}
                  onChange={(e) => setNewEntry({...newEntry, caloriesIntake: e.target.value})}
                  placeholder="Enter calories"
                  min="0"
                  required
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" disabled={saving}>{saving ? "Saving…" : "Save activity"}</button>
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <section className="recent-activity">
        <div className="section-heading">
          <div><span className="eyebrow">YOUR JOURNEY</span><h2>Recent check-ins</h2></div>
          <Link to="/progress">View progress <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? <p className="empty-state">Loading your activity…</p> : entries.length ? (
          <div className="activity-list">
            {entries.slice(0, 5).map((entry) => (
              <article className="activity-row" key={entry.id}>
                <div className="activity-date"><strong>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { day: "2-digit" })}</strong><span>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { month: "short" })}</span></div>
                <div className="activity-details"><strong>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" })}</strong><span>{Number(entry.steps || 0).toLocaleString()} steps · {Number(entry.waterMl || 0).toLocaleString()} ml water · {entry.exerciseMinutes || 0} min active</span></div>
              </article>
            ))}
          </div>
        ) : <p className="empty-state">Your first check-in is a great place to start. Log today’s activity above.</p>}
      </section>

      <section className="dashboard-tools">
        <div className="section-heading"><div><span className="eyebrow">KEEP YOUR MOMENTUM</span><h2>Your trackers</h2></div></div>
        <div className="dashboard-grid">
        <Link to="/exercise"><ExerciseTracker /></Link>
        <Link to="/diet"><DietTracker /></Link>
        <Link to="/progress"><ProgressReport /></Link>
        <Link to="/goals"><GoalSetting /></Link>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;