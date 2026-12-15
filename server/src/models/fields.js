import { Schema } from "mongoose";

// Les mêmes identifiants figurent dans les URL, les fiches et les étapes.
export const citySlug = {
  type: String,
  required: true,
  enum: ["marrakech", "chefchaouen", "fes", "essaouira", "tanger", "rabat", "casablanca", "meknes"],
};

export const text = { type: String, trim: true, required: true };
export const displayOrder = { type: Number, required: true, min: 1, validate: Number.isSafeInteger, unique: true };
export const photoKey = { type: String, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ };
export const latitude = { type: Number, min: -90, max: 90 };
export const longitude = { type: Number, min: -180, max: 180 };
export const visitMinutes = { type: Number, min: 1, validate: Number.isSafeInteger };

export const placeSchema = new Schema({
  name: text,
  description: text,
}, { _id: false });
