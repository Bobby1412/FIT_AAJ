import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLocalDate, getStoredUser, requestJson } from "../utils/api";
import "./ExercisePage.css";
import "./TrackerTheme.css";

const emptyForm = { name: "", duration: "", calories: "" };

const ExercisePage = () => {
  const [user] = useState(getStoredUser);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: "", error: false });
  const [form, setForm] = useState(emptyForm);
  const today = getLocalDate();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    requestJson(`/api/exercises/user/${user.id}`)
      .then((data) => setExercises(Array.isArray(data) ? data : []))
      .catch((error) => setStatus({ message: error.message, error: true }))
      .finally(() => setLoading(false));
  }, [user]);

  const todayExercises = exercises.filter((exercise) => exercise.date === today);
  const todayMinutes = todayExercises.reduce((total, exercise) => total + (exercise.duration || 0), 0);
  const todayCalories = todayExercises.reduce((total, exercise) => total + (exercise.caloriesBurned || 0), 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setStatus({ message: "Sign in to save your workout.", error: true });
      return;
    }
    setSaving(true);
    setStatus({ message: "", error: false });
    try {
      await requestJson("/api/exercises", {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          name: form.name.trim(),
          duration: Number(form.duration),
          caloriesBurned: form.calories === "" ? null : Number(form.calories),
          date: today
        })
      });
      const data = await requestJson(`/api/exercises/user/${user.id}`);
      setExercises(Array.isArray(data) ? data : []);
      setForm(emptyForm);
      setStatus({ message: "Workout saved. Nice work showing up for yourself.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!user || !window.confirm("Delete this workout?")) return;
    try {
      await requestJson(`/api/exercises/${id}`, { method: "DELETE" });
      setExercises((current) => current.filter((exercise) => exercise.id !== id));
      setStatus({ message: "Workout removed.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  };

  return (
    <main className="tracker-page exercise-page">
      <header className="tracker-heading">
        <div>
          <Link className="tracker-back" to="/dashboard"><span aria-hidden="true">←</span> Dashboard</Link>
          <span className="tracker-eyebrow"><span className="tracker-eyebrow-icon">↗</span> MOVEMENT, YOUR WAY</span>
          <h1>Make a little<br /><em>room to move.</em></h1>
          <p>Every walk, stretch, and strong finish counts. Log what you did and let the small wins add up.</p>
        </div>
        <div className="tracker-art exercise-art" aria-hidden="true">
          <span className="art-spark art-spark-one">✳</span>
          <span className="art-orbit-dot">✦</span>
          <div className="exercise-art-circle"><span>↗</span></div>
          <div className="art-sticker"><strong>{todayMinutes}</strong><span>MIN MOVED<br />TODAY</span></div>
        </div>
      </header>

      {!user ? (
        <section className="tracker-empty"><h2>Your next move starts here.</h2><p>Sign in to record workouts and build a movement routine that feels good.</p><Link to="/login">Sign in to continue</Link></section>
      ) : (
        <>
          <section className="tracker-stats" aria-label="Today's movement">
            <article><span className="tracker-stat-icon coral-icon">◷</span><div><span>Active minutes</span><strong>{todayMinutes}<small> min</small></strong></div><span className="stat-footnote">TODAY</span></article>
            <article><span className="tracker-stat-icon teal-icon">↗</span><div><span>Workouts</span><strong>{todayExercises.length}</strong></div><span className="stat-footnote">TODAY</span></article>
            <article><span className="tracker-stat-icon gold-icon">✳</span><div><span>Calories burned</span><strong>{todayCalories}<small> kcal</small></strong></div><span className="stat-footnote">TODAY</span></article>
          </section>

          <div className="tracker-columns">
            <section className="tracker-panel workout-form-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">A MOMENT FOR YOU</span><h2>Log a workout</h2></div><span className="panel-heading-icon">＋</span></div>
              <p className="panel-copy">What movement did you make time for today?</p>
              <form className="tracker-form exercise-form" onSubmit={handleSubmit}>
                <label htmlFor="exercise-name">Activity</label>
                <input id="exercise-name" type="text" name="name" placeholder="e.g. Morning walk" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength="120" required />
                <div className="form-pair">
                  <div><label htmlFor="exercise-duration">Duration</label><div className="input-with-unit"><input id="exercise-duration" type="number" name="duration" placeholder="30" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} min="1" step="1" required /><span>min</span></div></div>
                  <div><label htmlFor="exercise-calories">Calories <span className="optional-label">optional</span></label><div className="input-with-unit"><input id="exercise-calories" type="number" name="calories" placeholder="180" value={form.calories} onChange={(event) => setForm({ ...form, calories: event.target.value })} min="0" step="1" /><span>kcal</span></div></div>
                </div>
                <button className="tracker-submit" type="submit" disabled={saving}>{saving ? "Saving your workout…" : "Save workout"} <span aria-hidden="true">→</span></button>
              </form>
              {status.message && <p className={`tracker-status ${status.error ? "is-error" : ""}`} role={status.error ? "alert" : "status"}>{status.message}</p>}
            </section>

            <section className="tracker-panel activity-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">KEEP YOUR MOMENTUM</span><h2>Your movement</h2></div><span className="workout-count">{exercises.length} {exercises.length === 1 ? "SESSION" : "SESSIONS"}</span></div>
              {loading ? <p className="tracker-empty-note">Loading your workouts…</p> : exercises.length === 0 ? (
                <div className="tracker-empty-inline"><span>↗</span><h3>Your first workout is waiting.</h3><p>Log any kind of movement. It all counts.</p></div>
              ) : (
                <ul className="tracker-entry-list">
                  {exercises.map((exercise) => (
                    <li className="tracker-entry exercise-entry" key={exercise.id}>
                      <span className="entry-icon">↗</span>
                      <div className="entry-main"><strong>{exercise.name}</strong><span>{new Date(`${exercise.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}{exercise.caloriesBurned !== null && exercise.caloriesBurned !== undefined ? ` · ${exercise.caloriesBurned} kcal` : ""}</span></div>
                      <strong className="entry-value">{exercise.duration}<small> min</small></strong>
                      <button className="entry-delete" type="button" aria-label={`Delete ${exercise.name}`} onClick={() => handleDelete(exercise.id)}>×</button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="movement-note"><span>✳</span><p>Progress isn't a straight line. Showing up is what matters.</p></div>
            </section>
          </div>
        </>
      )}
    </main>
  );
};

export default ExercisePage;
