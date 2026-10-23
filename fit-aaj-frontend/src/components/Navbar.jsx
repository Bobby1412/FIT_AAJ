import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("fitUser"));
  const [userEmail, setUserEmail] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem("fitUser") || "null");
      return u?.email || "";
    } catch {
      return "";
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const onStorage = () => {
      const raw = localStorage.getItem("fitUser");
      setIsLoggedIn(!!raw);
      try {
        const u = JSON.parse(raw || "null");
        setUserEmail(u?.email || "");
      } catch {
        setUserEmail("");
      }
    };
    window.addEventListener("storage", onStorage);
    // Initialize from current storage
    onStorage();
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("fitUser");
    window.dispatchEvent(new Event("storage"));
    setIsLoggedIn(false);
    setUserEmail("");
    setIsOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="navbar">
      <Link className="navbar-logo" to="/" onClick={closeMenu}>
        <span className="brand-mark" aria-hidden="true">f</span>
        <span>fit<span className="brand-accent">aaj</span></span>
      </Link>
      <button className="navbar-toggle" type="button" aria-label={isOpen ? "Close navigation" : "Open navigation"} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span></span><span></span>
      </button>
      <div className={`navbar-content ${isOpen ? "open" : ""}`}>
        <div className="navbar-links">
          <NavLink to="/" onClick={closeMenu} end>Home</NavLink>
          <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
          {isLoggedIn && <>
            <NavLink to="/exercise" onClick={closeMenu}>Movement</NavLink>
            <NavLink to="/diet" onClick={closeMenu}>Nutrition</NavLink>
            <NavLink to="/progress" onClick={closeMenu}>Progress</NavLink>
            <NavLink to="/goals" onClick={closeMenu}>Goals</NavLink>
          </>}
        </div>
        <div className="navbar-actions">
          {isLoggedIn ? (
            <>
              {userEmail && <span className="navbar-user">{userEmail}</span>}
              <button className="navbar-logout" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="navbar-login" to="/login" onClick={closeMenu}>Log in</Link>
              <Link className="navbar-join" to="/register" onClick={closeMenu}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
