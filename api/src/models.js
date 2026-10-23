import mongoose from "mongoose";

const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true });

const dashboardEntrySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  date: { type: String, required: true },
  steps: { type: Number, default: 0, min: 0 },
  waterMl: { type: Number, default: 0, min: 0 },
  exerciseMinutes: { type: Number, default: 0, min: 0 },
  caloriesIntake: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
dashboardEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

const exerciseSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  duration: { type: Number, required: true, min: 1 },
  caloriesBurned: { type: Number, default: null, min: 0 },
  date: { type: String, required: true }
}, { timestamps: true });
exerciseSchema.index({ userId: 1, date: -1 });

const dietEntrySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  foodName: { type: String, required: true, trim: true, maxlength: 120 },
  calories: { type: Number, required: true, min: 0 },
  meal: { type: String, required: true, enum: ["Breakfast", "Lunch", "Dinner", "Snack"] },
  date: { type: String, required: true }
}, { timestamps: true });
dietEntrySchema.index({ userId: 1, date: -1 });

const goalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  deadline: { type: String, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });
goalSchema.index({ userId: 1, deadline: 1 });

export const User = model("User", userSchema);
export const DashboardEntry = model("DashboardEntry", dashboardEntrySchema);
export const Exercise = model("Exercise", exerciseSchema);
export const DietEntry = model("DietEntry", dietEntrySchema);
export const Goal = model("Goal", goalSchema);

export function serializeDocument(document) {
  const { _id, __v, userId, ...fields } = document.toObject();
  return { id: _id.toString(), ...fields };
}
