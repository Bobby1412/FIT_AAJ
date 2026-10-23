import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";
import "./AuthExperience.css";
import { requestJson } from "../utils/api";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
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
      const data = await requestJson("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: normalizedEmail, password })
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
        <span className="eyebrow">A FRESH START</span>
        <h1 className="auth-title">Make room for better habits.</h1>
        <p className="auth-intro">Create your account and make today count.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Your name</label>
          <input id="register-name" type="text" autoComplete="name" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} required />
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="register-password">Password</label>
          <input id="register-password" type="password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button type="submit" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
      </section>
    </div>
  );
};

export default Register;
