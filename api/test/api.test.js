import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { isDate, isNonNegativeInteger, isObjectId } from "../src/validation.js";

const jwtSecret = "test-only-jwt-secret-that-is-long-enough";
const app = createApp({
  jwtSecret,
  corsOrigins: ["http://localhost:5173"]
});
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe("API validation", () => {
  it("accepts real calendar dates and rejects impossible dates", () => {
    assert.equal(isDate("2024-02-29"), true);
    assert.equal(isDate("2025-02-29"), false);
    assert.equal(isDate("2025-2-03"), false);
  });

  it("accepts only non-negative whole-number metrics", () => {
    assert.equal(isNonNegativeInteger(0), true);
    assert.equal(isNonNegativeInteger(12), true);
    assert.equal(isNonNegativeInteger(-1), false);
    assert.equal(isNonNegativeInteger(1.5), false);
  });

  it("validates MongoDB document identifiers", () => {
    assert.equal(isObjectId("507f1f77bcf86cd799439011"), true);
    assert.equal(isObjectId("not-an-id"), false);
  });
});

describe("API routes", () => {
  it("reports database readiness from the health route", async () => {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: "unavailable" });
  });

  it("requires a bearer token for user data", async () => {
    const response = await fetch(`${baseUrl}/api/dashboard/507f1f77bcf86cd799439011`);
    assert.equal(response.status, 401);
    assert.equal((await response.json()).message, "Please sign in to continue.");
  });

  it("does not allow a signed-in user to read another user's data", async () => {
    const token = jwt.sign({ sub: "507f1f77bcf86cd799439011" }, jwtSecret);
    const response = await fetch(`${baseUrl}/api/dashboard/507f1f77bcf86cd799439012`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(response.status, 403);
  });

  it("rejects invalid activity before attempting a database write", async () => {
    const userId = "507f1f77bcf86cd799439011";
    const token = jwt.sign({ sub: userId }, jwtSecret);
    const response = await fetch(`${baseUrl}/api/dashboard`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ userId, date: "2025-02-29", steps: 100 })
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: "Enter a valid date." });
  });

  it("rejects invalid registration input before touching the database", async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", email: "not-an-email", password: "short" })
    });
    assert.equal(response.status, 400);
  });
});
