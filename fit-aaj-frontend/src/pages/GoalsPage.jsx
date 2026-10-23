import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLocalDate, getStoredUser, requestJson } from "../utils/api";
import "./GoalsPage.css";
import "./TrackerTheme.css";

const emptyForm = { title: "", deadline: "" };

const GoalsPage = () => {
  const [user] = useState(getStoredUser);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: "", error: false });
  const [form, setForm] = useState(emptyForm);
  const today = getLocalDate();
  const completedGoals = goals.filter((goal) => goal.completed);
  const activeGoals = goals.filter((goal) => !goal.completed);
  const completion = goals.length ? Math.round((completedGoals.length / goals.length) * 100) : 0;

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    requestJson(`/api/goals/user/${user.id}`)
      .then((data) => setGoals(Array.isArray(data) ? data : []))
      .catch((error) => setStatus({ message: error.message, error: true }))
      .finally(() => setLoading(false));
  }, [user]);

  const refreshGoals = async () => {
    const data = await requestJson(`/api/goals/user/${user.id}`);
    setGoals(Array.isArray(data) ? data : []);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setStatus({ message: "Sign in to save your goals.", error: true });
      return;
    }
    setSaving(true);
    setStatus({ message: "", error: false });
    try {
      await requestJson("/api/goals", {
        method: "POST",
        body: JSON.stringify({ userId: user.id, title: form.title.trim(), deadline: form.deadline })
      });
      await refreshGoals();
      setForm(emptyForm);
      setStatus({ message: "A new goal, a new little promise to yourself.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (goal) => {
    if (!user) return;
    try {
      await requestJson(`/api/goals/${goal.id}/toggle`, { method: "PUT" });
      await refreshGoals();
      setStatus({ message: goal.completed ? "Goal moved back to your active list." : "Goal complete. Take a moment to celebrate!", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  };

  const handleDelete = async (id) => {
    if (!user || !window.confirm("Delete this goal?")) return;
    try {
      await requestJson(`/api/goals/${id}`, { method: "DELETE" });
      setGoals((current) => current.filter((goal) => goal.id !== id));
      setStatus({ message: "Goal removed.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  };

  return (
    <main className="tracker-page goals-page">
      <header className="tracker-heading">
        <div>
          <Link className="tracker-back" to="/dashboard"><span aria-hidden="true">←</span> Dashboard</Link>
          <span className="tracker-eyebrow"><span className="tracker-eyebrow-icon">✳</span> YOUR GOALS, YOUR PACE</span>
          <h1>Dream a little.<br /><em>Then begin.</em></h1>
          <p>Big changes start with small promises. Pick a goal that matters to you, then take it one day at a time.</p>
        </div>
        <div className="tracker-art goals-art" aria-hidden="true">
          <span className="art-spark art-spark-one">✳</span><span className="art-orbit-dot">✦</span>
          <div className="goals-art-sun"><span>✳</span></div>
          <div className="art-sticker"><strong>{completion}<small>%</small></strong><span>GOALS<br />COMPLETE</span></div>
        </div>
      </header>

      {!user ? (
        <section className="tracker-empty"><h2>Make a promise to future you.</h2><p>Sign in to set personal goals and celebrate every milestone along the way.</p><Link to="/login">Sign in to continue</Link></section>
      ) : (
        <>
          <section className="tracker-stats goal-stats" aria-label="Goal summary">
            <article><span className="tracker-stat-icon coral-icon">◎</span><div><span>Goals in motion</span><strong>{activeGoals.length}</strong></div><span className="stat-footnote">ACTIVE</span></article>
            <article><span className="tracker-stat-icon teal-icon">✓</span><div><span>Little wins</span><strong>{completedGoals.length}</strong></div><span className="stat-footnote">COMPLETE</span></article>
            <article className="goal-progress-stat"><span className="tracker-stat-icon gold-icon">↗</span><div><span>Look at you go</span><strong>{completion}<small>%</small></strong></div><span className="goal-progress-track"><i style={{ width: `${completion}%` }} /></span></article>
          </section>

          <div className="tracker-columns goals-columns">
            <section className="tracker-panel goal-form-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">START SOMEWHERE</span><h2>Plant a new seed</h2></div><span className="panel-heading-icon">＋</span></div>
              <p className="panel-copy">Make it personal. Your goal, your timeline, your way.</p>
              <form className="tracker-form goal-form" onSubmit={handleSubmit}>
                <label htmlFor="goal-title">What would you like to work toward?</label>
                <input id="goal-title" type="text" name="title" placeholder="e.g. Take a walk every day" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength="160" required />
                <label htmlFor="goal-deadline">A date to aim for</label>
                <input id="goal-deadline" type="date" name="deadline" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} min={today} required />
                <button className="tracker-submit" type="submit" disabled={saving}>{saving ? "Planting your goal…" : "Add my goal"} <span aria-hidden="true">→</span></button>
              </form>
              {status.message && <p className={`tracker-status ${status.error ? "is-error" : ""}`} role={status.error ? "alert" : "status"}>{status.message}</p>}
              <div className="goal-kind-note"><span>♡</span><p>No goal is too small when it moves you forward.</p></div>
            </section>

            <section className="tracker-panel goals-list-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">ONE STEP AT A TIME</span><h2>Your intentions</h2></div><span className="workout-count">{goals.length} {goals.length === 1 ? "GOAL" : "GOALS"}</span></div>
              {loading ? <p className="tracker-empty-note">Loading your goals…</p> : goals.length === 0 ? (
                <div className="tracker-empty-inline"><span>✳</span><h3>Your next chapter starts with one goal.</h3><p>What would make you proud a little further down the road?</p></div>
              ) : (
                <div className="goal-list-groups">
                  {activeGoals.length > 0 && <div className="goal-group"><h3>IN PROGRESS <span>{activeGoals.length}</span></h3><ul className="tracker-entry-list goals-entry-list">{activeGoals.map((goal) => <GoalItem key={goal.id} goal={goal} onToggle={toggleComplete} onDelete={handleDelete} />)}</ul></div>}
                  {completedGoals.length > 0 && <div className="goal-group completed-goal-group"><h3>LOOK AT YOU GO <span>{completedGoals.length}</span></h3><ul className="tracker-entry-list goals-entry-list">{completedGoals.map((goal) => <GoalItem key={goal.id} goal={goal} onToggle={toggleComplete} onDelete={handleDelete} />)}</ul></div>}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
};

function GoalItem({ goal, onToggle, onDelete }) {
  const isOverdue = !goal.completed && goal.deadline < getLocalDate();
  return (
    <li className={`tracker-entry goal-entry ${goal.completed ? "goal-completed" : ""}`}>
      <button className={`goal-check ${goal.completed ? "checked" : ""}`} type="button" aria-label={goal.completed ? `Reopen ${goal.title}` : `Complete ${goal.title}`} onClick={() => onToggle(goal)}>{goal.completed ? "✓" : ""}</button>
      <div className="entry-main"><strong>{goal.title}</strong><span className={isOverdue ? "goal-overdue" : ""}>{isOverdue ? "A little past the date · " : "Aiming for · "}{new Date(`${goal.deadline}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span></div>
      <button className="entry-delete" type="button" aria-label={`Delete ${goal.title}`} onClick={() => onDelete(goal.id)}>×</button>
    </li>
  );
}

export default GoalsPage;
