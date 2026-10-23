import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";
import "./AuthExperience.css";
import { requestJson } from "../utils/api";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const normalizedEmail = email.trim();
      const data = await requestJson("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password })
      });
      if (!data.userId) throw new Error("The server did not return a user account.");
      localStorage.setItem("fitUser", JSON.stringify({ id: data.userId, name: data.name, email: normalizedEmail, token: data.token }));
      window.dispatchEvent(new Event("storage"));
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <section className="auth-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h1 className="auth-title">Pick up where you left off.</h1>
        <p className="auth-intro">Your next small win is waiting.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="auth-footer">New to fitaaj? <Link to="/register">Create an account</Link></p>
      </section>
    </div>
  );
};

export default Login;
