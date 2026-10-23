import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import mongoose from "mongoose";
import { createAuthenticate, createAuthHandlers } from "./auth.js";
import { DashboardEntry, DietEntry, Exercise, Goal, serializeDocument } from "./models.js";
import { isDate, isNonNegativeInteger, isObjectId } from "./validation.js";

const meals = new Set(["Breakfast", "Lunch", "Dinner", "Snack"]);

export function createApp({ jwtSecret, corsOrigins }) {
  const app = express();
  const authenticate = createAuthenticate(jwtSecret);
  const auth = createAuthHandlers(jwtSecret);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes("*") || corsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("This origin is not allowed by CORS."));
    }
  }));
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (_request, response) => {
    const databaseReady = mongoose.connection.readyState === 1;
    return response.status(databaseReady ? 200 : 503).json({ status: databaseReady ? "ok" : "unavailable" });
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many sign-in attempts. Please try again later." }
  });
  app.post("/api/auth/register", authLimiter, auth.register);
  app.post("/api/auth/login", authLimiter, auth.login);

  app.use("/api", authenticate);

  app.post("/api/dashboard", async (request, response) => {
    const { userId, date, steps = 0, waterMl = 0, exerciseMinutes = 0, caloriesIntake = 0 } = request.body || {};
    if (!isOwner(userId, request.userId, response) || !isDate(date)) {
      if (!response.headersSent) response.status(400).json({ message: "Enter a valid date." });
      return;
    }
    const metrics = { steps, waterMl, exerciseMinutes, caloriesIntake };
    if (Object.values(metrics).some((value) => !isNonNegativeInteger(value))) {
      return response.status(400).json({ message: "Activity values must be non-negative whole numbers." });
    }

    const entry = await DashboardEntry.findOneAndUpdate(
      { userId: request.userId, date },
      { $set: metrics, $setOnInsert: { userId: request.userId, date } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return response.json({ message: "dashboard saved", id: entry._id.toString() });
  });

  app.get("/api/dashboard/:userId", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    const entries = await DashboardEntry.find({ userId: request.userId }).sort({ date: -1 }).lean();
    return response.json(entries.map(serializePlainObject));
  });

  app.post("/api/exercises", async (request, response) => {
    const { userId, name, duration, caloriesBurned = null, date } = request.body || {};
    if (!isOwner(userId, request.userId, response)) return;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 120 || !Number.isInteger(duration) || duration < 1 || !isDate(date) || (caloriesBurned !== null && !isNonNegativeInteger(caloriesBurned))) {
      return response.status(400).json({ message: "Enter a name, a positive whole-minute duration, valid calories, and a valid date." });
    }
    const exercise = await Exercise.create({ userId: request.userId, name: name.trim(), duration, caloriesBurned, date });
    return response.status(201).json({ message: "Exercise added successfully", id: exercise._id.toString() });
  });

  app.get("/api/exercises/user/:userId", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    const exercises = await Exercise.find({ userId: request.userId }).sort({ date: -1, createdAt: -1 });
    return response.json(exercises.map(serializeDocument));
  });

  app.get("/api/exercises/user/:userId/date/:date", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    if (!isDate(request.params.date)) return response.status(400).json({ message: "Enter a valid date." });
    const exercises = await Exercise.find({ userId: request.userId, date: request.params.date }).sort({ createdAt: -1 });
    return response.json(exercises.map(serializeDocument));
  });

  app.delete("/api/exercises/:id", async (request, response) => {
    const deleted = await deleteOwnedDocument(Exercise, request.params.id, request.userId);
    if (!deleted) return response.status(404).json({ message: "Exercise not found." });
    return response.json({ message: "Exercise deleted successfully" });
  });

  app.post("/api/diet", async (request, response) => {
    const { userId, foodName, calories, meal, date } = request.body || {};
    if (!isOwner(userId, request.userId, response)) return;
    if (typeof foodName !== "string" || !foodName.trim() || foodName.trim().length > 120 || !isNonNegativeInteger(calories) || !meals.has(meal) || !isDate(date)) {
      return response.status(400).json({ message: "Enter a food name, non-negative whole-number calories, valid meal, and date." });
    }
    const entry = await DietEntry.create({ userId: request.userId, foodName: foodName.trim(), calories, meal, date });
    return response.status(201).json({ message: "Food added successfully", id: entry._id.toString() });
  });

  app.get("/api/diet/user/:userId", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    const entries = await DietEntry.find({ userId: request.userId }).sort({ date: -1, createdAt: -1 });
    return response.json(entries.map(serializeDocument));
  });

  app.get("/api/diet/user/:userId/date/:date", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    if (!isDate(request.params.date)) return response.status(400).json({ message: "Enter a valid date." });
    const entries = await DietEntry.find({ userId: request.userId, date: request.params.date }).sort({ createdAt: -1 });
    return response.json(entries.map(serializeDocument));
  });

  app.delete("/api/diet/:id", async (request, response) => {
    const deleted = await deleteOwnedDocument(DietEntry, request.params.id, request.userId);
    if (!deleted) return response.status(404).json({ message: "Food entry not found." });
    return response.json({ message: "Food entry deleted successfully" });
  });

  app.post("/api/goals", async (request, response) => {
    const { userId, title, deadline } = request.body || {};
    if (!isOwner(userId, request.userId, response)) return;
    if (typeof title !== "string" || !title.trim() || title.trim().length > 160 || !isDate(deadline)) {
      return response.status(400).json({ message: "Enter a goal title and a valid deadline." });
    }
    const goal = await Goal.create({ userId: request.userId, title: title.trim(), deadline, completed: false });
    return response.status(201).json({ message: "Goal added successfully", id: goal._id.toString() });
  });

  app.get("/api/goals/user/:userId", async (request, response) => {
    if (!isOwner(request.params.userId, request.userId, response)) return;
    const goals = await Goal.find({ userId: request.userId }).sort({ deadline: 1 });
    return response.json(goals.map(serializeDocument));
  });

  app.put("/api/goals/:id/toggle", async (request, response) => {
    if (!isObjectId(request.params.id)) return response.status(404).json({ message: "Goal not found." });
    const goal = await Goal.findOne({ _id: request.params.id, userId: request.userId });
    if (!goal) return response.status(404).json({ message: "Goal not found." });
    goal.completed = !goal.completed;
    await goal.save();
    return response.json({ message: "Goal updated successfully", completed: goal.completed });
  });

  app.delete("/api/goals/:id", async (request, response) => {
    const deleted = await deleteOwnedDocument(Goal, request.params.id, request.userId);
    if (!deleted) return response.status(404).json({ message: "Goal not found." });
    return response.json({ message: "Goal deleted successfully" });
  });

  app.use((_request, response) => response.status(404).json({ message: "Route not found." }));
  app.use((error, _request, response, _next) => {
    if (error.code === 11000) {
      const message = error.keyPattern?.email ? "Email already in use" : "A record with these details already exists.";
      return response.status(409).json({ message });
    }
    if (error instanceof SyntaxError && error.status === 400) {
      return response.status(400).json({ message: "Request body must be valid JSON." });
    }
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return response.status(400).json({ message: "The request contains invalid data." });
    }
    if (error.message === "This origin is not allowed by CORS.") {
      return response.status(403).json({ message: error.message });
    }
    console.error("API request failed:", error);
    return response.status(500).json({ message: "An unexpected server error occurred." });
  });

  return app;
}

function isOwner(requestedUserId, authenticatedUserId, response) {
  if (!isObjectId(requestedUserId)) {
    response.status(400).json({ message: "Enter a valid user id." });
    return false;
  }
  if (requestedUserId !== authenticatedUserId) {
    response.status(403).json({ message: "You cannot access another user’s data." });
    return false;
  }
  return true;
}

async function deleteOwnedDocument(Model, id, userId) {
  if (!isObjectId(id)) return null;
  return Model.findOneAndDelete({ _id: id, userId });
}

function serializePlainObject(document) {
  const { _id, __v, userId, ...fields } = document;
  return { id: _id.toString(), ...fields };
}
