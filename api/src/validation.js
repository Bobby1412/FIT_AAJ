import mongoose from "mongoose";

export function isObjectId(value) {
  return mongoose.isValidObjectId(value);
}

export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}
