import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 8080);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!mongoUri) throw new Error("MONGODB_URI is required.");
if (!jwtSecret || jwtSecret.length < 32 || /replace|change[-_ ]?me/i.test(jwtSecret)) {
  throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port.");

await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10_000 });
const app = createApp({ jwtSecret, corsOrigins });
const server = app.listen(port, () => console.log(`FIT AAJ API listening on port ${port}`));

async function shutdown(signal) {
  console.log(`${signal} received; shutting down.`);
  server.close(async (error) => {
    if (error) {
      console.error("Failed to close the API server:", error);
      process.exitCode = 1;
    }
    await mongoose.disconnect();
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
