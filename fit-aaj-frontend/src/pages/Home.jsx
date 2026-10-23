import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const destination = localStorage.getItem("fitUser") ? "/dashboard" : "/register";

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-kicker"><span></span> WELLNESS, AT YOUR OWN PACE</span>
          <h1 className="home-title">Feel good.<br /><em>Show up for you.</em></h1>
          <p className="home-subtitle">A calmer way to care for your health. Track the little things, celebrate your consistency, and build a routine that feels like yours.</p>
          <div className="hero-actions">
            <button className="home-button" onClick={() => navigate(destination)}>Start your journey <span aria-hidden="true">→</span></button>
            <span className="hero-note">Free to start · Progress at your pace</span>
          </div>
          <div className="hero-proof"><div className="proof-avatars" aria-hidden="true"><span>✦</span><span>↗</span><span>♡</span></div><span>Small steps. Real progress.</span></div>
        </div>
        <div className="hero-art" aria-label="A simple illustration celebrating healthy habits">
          <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
          <div className="art-center"><span className="art-sun">☼</span><span className="art-leaf leaf-one">⌁</span><span className="art-leaf leaf-two">⌁</span></div>
          <div className="art-caption"><span>YOUR DAILY RESET</span><strong>One day at a time.</strong></div>
          <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span>
        </div>
      </section>

      <section className="features-section">
        <div className="features-heading"><span className="hero-kicker">A LITTLE OF EVERYTHING</span><h2 className="features-title">Your wellbeing, in one place.</h2><p>Simple tools that help good habits find their way into your day.</p></div>
        <div className="features-container">
          <article className="feature-card"><span className="feature-number">01</span><span className="feature-icon">◌</span><h3>Move your way</h3><p>Keep track of workouts and daily activity, without the pressure.</p><span className="feature-link">Movement <span aria-hidden="true">↗</span></span></article>
          <article className="feature-card"><span className="feature-number">02</span><span className="feature-icon">⌁</span><h3>Feel nourished</h3><p>Notice what you eat and make space for choices that feel good.</p><span className="feature-link">Nutrition <span aria-hidden="true">↗</span></span></article>
          <article className="feature-card"><span className="feature-number">03</span><span className="feature-icon">↗</span><h3>See your growth</h3><p>Celebrate the patterns, milestones, and small wins along the way.</p><span className="feature-link">Your progress <span aria-hidden="true">↗</span></span></article>
        </div>
      </section>
      <section className="home-bottom"><span>There’s no perfect pace. Just your pace.</span><button onClick={() => navigate(destination)}>Make today yours <span aria-hidden="true">→</span></button></section>
    </div>
  );
};

export default Home;
