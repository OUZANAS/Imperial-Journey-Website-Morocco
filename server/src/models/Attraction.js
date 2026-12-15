import { model, Schema } from "mongoose";
import { City } from "./City.js";
import { citySlug, displayOrder, latitude, longitude, photoKey, text, visitMinutes } from "./fields.js";

const attractionSchema = new Schema({
  citySlug: { ...citySlug, immutable: true },
  slug: { ...text, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, immutable: true },
  displayOrder,
  name: text,
  description: text,
  category: { ...text, enum: ["Monument", "Artisanat", "Culture", "Balade"] },
  photo: photoKey,
  lat: latitude,
  lon: longitude,
  visitMinutes,
  estimatedCostMAD: { type: Number, min: 0, validate: Number.isFinite },
}, { timestamps: true });

// Deux villes peuvent avoir des lieux portant le même nom.
attractionSchema.index({ citySlug: 1, slug: 1 }, { unique: true });
attractionSchema.virtual("city", {
  ref: City,
  localField: "citySlug",
  foreignField: "slug",
  justOne: true,
});

attractionSchema.pre("validate", function () {
  if ((this.lat == null) !== (this.lon == null)) {
    this.invalidate(this.lat == null ? "lat" : "lon", "Renseignez la latitude et la longitude ensemble.");
  }
});

export const Attraction = model("Attraction", attractionSchema);
