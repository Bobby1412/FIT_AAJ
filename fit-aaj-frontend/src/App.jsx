// src/App.jsx
import { lazy, Suspense } from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";   

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ExercisePage from "./pages/ExercisePage";
import DietPage from "./pages/DietPage";
const ProgressPage = lazy(() => import("./pages/ProgressPage"));
import GoalsPage from "./pages/GoalsPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  return (
    <Router>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/exercise" element={<ExercisePage />} />
        <Route path="/diet" element={<DietPage />} />
        <Route
          path="/progress"
          element={
            <Suspense fallback={<div className="route-loading" role="status">Loading your progress…</div>}>
              <ProgressPage />
            </Suspense>
          }
        />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;
