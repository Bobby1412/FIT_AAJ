import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "./models.js";
import { isObjectId } from "./validation.js";

export function createAuthHandlers(jwtSecret) {
  return {
    register: async (request, response) => {
      const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
      const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
      const password = typeof request.body?.password === "string" ? request.body.password : "";
      if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 72) {
        return response.status(400).json({ message: "Enter a valid name, email, and password of 8–72 characters." });
      }

      if (await User.exists({ email })) {
        return response.status(409).json({ message: "Email already in use" });
      }

      const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
      return response.status(201).json({
        message: "signup successful",
        ...createSession(user, jwtSecret)
      });
    },

    login: async (request, response) => {
      const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
      const password = typeof request.body?.password === "string" ? request.body.password : "";
      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return response.status(401).json({ message: "Invalid credentials" });
      }

      return response.json({ message: "login successful", ...createSession(user, jwtSecret) });
    }
  };
}

function createSession(user, jwtSecret) {
  return {
    userId: user._id.toString(),
    name: user.name,
    token: jwt.sign({ sub: user._id.toString() }, jwtSecret, { expiresIn: "7d" })
  };
}

export function createAuthenticate(jwtSecret) {
  return (request, response, next) => {
    const [scheme, token] = (request.get("authorization") || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      return response.status(401).json({ message: "Please sign in to continue." });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      if (typeof payload.sub !== "string" || !isObjectId(payload.sub)) {
        return response.status(401).json({ message: "Your session is invalid. Please sign in again." });
      }
      request.userId = payload.sub;
      return next();
    } catch {
      return response.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
  };
}
