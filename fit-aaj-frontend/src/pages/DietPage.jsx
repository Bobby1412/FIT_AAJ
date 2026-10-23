import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLocalDate, getStoredUser, requestJson } from "../utils/api";
import "./DietPage.css";
import "./TrackerTheme.css";

const meals = [
  { name: "Breakfast", icon: "☀", color: "meal-gold" },
  { name: "Lunch", icon: "◉", color: "meal-coral" },
  { name: "Dinner", icon: "☾", color: "meal-teal" },
  { name: "Snack", icon: "✳", color: "meal-lilac" }
];
const emptyForm = { name: "", calories: "", meal: "Breakfast" };

const DietPage = () => {
  const [user] = useState(getStoredUser);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: "", error: false });
  const [form, setForm] = useState(emptyForm);
  const today = getLocalDate();
  const todayFoods = foods.filter((food) => food.date === today);
  const totalCalories = todayFoods.reduce((sum, food) => sum + (food.calories || 0), 0);
  const mealCount = new Set(todayFoods.map((food) => food.meal)).size;

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    requestJson(`/api/diet/user/${user.id}`)
      .then((data) => setFoods(Array.isArray(data) ? data : []))
      .catch((error) => setStatus({ message: error.message, error: true }))
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setStatus({ message: "Sign in to save your meals.", error: true });
      return;
    }
    setSaving(true);
    setStatus({ message: "", error: false });
    try {
      await requestJson("/api/diet", {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          foodName: form.name.trim(),
          calories: Number(form.calories || 0),
          meal: form.meal,
          date: today
        })
      });
      const data = await requestJson(`/api/diet/user/${user.id}`);
      setFoods(Array.isArray(data) ? data : []);
      setForm(emptyForm);
      setStatus({ message: "Meal saved. Nourishing yourself is always a good place to start.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!user || !window.confirm("Remove this meal from your food log?")) return;
    try {
      await requestJson(`/api/diet/${id}`, { method: "DELETE" });
      setFoods((current) => current.filter((food) => food.id !== id));
      setStatus({ message: "Meal removed.", error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  };

  return (
    <main className="tracker-page diet-page">
      <header className="tracker-heading">
        <div>
          <Link className="tracker-back" to="/dashboard"><span aria-hidden="true">←</span> Dashboard</Link>
          <span className="tracker-eyebrow"><span className="tracker-eyebrow-icon">✳</span> NOURISHMENT, NO PRESSURE</span>
          <h1>Good food.<br /><em>Good energy.</em></h1>
          <p>Get curious about what fuels you. This is about feeling good, not being perfect.</p>
        </div>
        <div className="tracker-art diet-art" aria-hidden="true">
          <span className="art-spark art-spark-one">✳</span><span className="art-orbit-dot">✦</span>
          <div className="diet-art-plate"><span>✿</span><i></i><b></b></div>
          <div className="art-sticker"><strong>{totalCalories.toLocaleString()}</strong><span>CALORIES<br />TODAY</span></div>
        </div>
      </header>

      {!user ? (
        <section className="tracker-empty"><h2>Make space for good energy.</h2><p>Sign in to keep a personal food log and see what you’ve been enjoying.</p><Link to="/login">Sign in to continue</Link></section>
      ) : (
        <>
          <section className="tracker-stats diet-stats" aria-label="Today's food">
            <article><span className="tracker-stat-icon coral-icon">◉</span><div><span>Calories logged</span><strong>{totalCalories.toLocaleString()}<small> kcal</small></strong></div><span className="stat-footnote">TODAY</span></article>
            <article><span className="tracker-stat-icon teal-icon">⌂</span><div><span>Meals enjoyed</span><strong>{todayFoods.length}</strong></div><span className="stat-footnote">TODAY</span></article>
            <article><span className="tracker-stat-icon gold-icon">✳</span><div><span>Meal moments</span><strong>{mealCount}<small> / 4</small></strong></div><span className="stat-footnote">TODAY</span></article>
          </section>

          <div className="tracker-columns">
            <section className="tracker-panel meal-form-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">SOMETHING GOOD</span><h2>Add to your day</h2></div><span className="panel-heading-icon">＋</span></div>
              <p className="panel-copy">Log a meal or snack. No judgment, just a little more awareness.</p>
              <form className="tracker-form diet-form" onSubmit={handleSubmit}>
                <label htmlFor="food-name">What did you have?</label>
                <input id="food-name" type="text" name="name" placeholder="e.g. Avocado toast" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength="120" required />
                <div className="meal-picker" role="group" aria-label="Choose a meal">
                  {meals.map((meal) => <button className={`meal-choice ${form.meal === meal.name ? "selected" : ""} ${meal.color}`} type="button" key={meal.name} aria-pressed={form.meal === meal.name} onClick={() => setForm({ ...form, meal: meal.name })}><span>{meal.icon}</span>{meal.name}</button>)}
                </div>
                <label htmlFor="food-calories">Calories <span className="optional-label">optional, if you know</span></label>
                <div className="input-with-unit"><input id="food-calories" type="number" name="calories" placeholder="350" value={form.calories} onChange={(event) => setForm({ ...form, calories: event.target.value })} min="0" step="1" /><span>kcal</span></div>
                <button className="tracker-submit" type="submit" disabled={saving}>{saving ? "Saving your meal…" : "Add to my food log"} <span aria-hidden="true">→</span></button>
              </form>
              {status.message && <p className={`tracker-status ${status.error ? "is-error" : ""}`} role={status.error ? "alert" : "status"}>{status.message}</p>}
            </section>

            <section className="tracker-panel food-log-panel">
              <div className="tracker-panel-heading"><div><span className="tracker-eyebrow">A LITTLE LOOK BACK</span><h2>Today’s food log</h2></div><span className="workout-count">{todayFoods.length} {todayFoods.length === 1 ? "MEAL" : "MEALS"}</span></div>
              {loading ? <p className="tracker-empty-note">Loading your food log…</p> : todayFoods.length === 0 ? (
                <div className="tracker-empty-inline"><span>☀</span><h3>There’s room for your first meal.</h3><p>Whatever you ate, it belongs here.</p></div>
              ) : (
                <ul className="tracker-entry-list food-entry-list">
                  {todayFoods.map((food) => {
                    const meal = meals.find((item) => item.name === food.meal) || meals[3];
                    return <li className="tracker-entry food-entry" key={food.id}><span className={`entry-icon ${meal.color}`}>{meal.icon}</span><div className="entry-main"><strong>{food.foodName}</strong><span>{food.meal} · {food.calories.toLocaleString()} kcal</span></div><button className="entry-delete" type="button" aria-label={`Delete ${food.foodName}`} onClick={() => handleDelete(food.id)}>×</button></li>;
                  })}
                </ul>
              )}
              <div className="nourishment-note"><span>♡</span><p>Food is nourishment, culture, connection, and joy. Make this log work for you.</p></div>
            </section>
          </div>
        </>
      )}
    </main>
  );
};

export default DietPage;
