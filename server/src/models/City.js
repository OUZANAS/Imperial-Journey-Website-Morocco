import { model, Schema } from "mongoose";
import { citySlug, displayOrder, latitude, longitude, photoKey, placeSchema, text, visitMinutes } from "./fields.js";

const citySchema = new Schema({
  slug: { ...citySlug, unique: true, immutable: true },
  displayOrder,
  name: text,
  arabic: text,
  heading: text,
  region: text,
  intro: text,
  lat: { ...latitude, required: true },
  lon: { ...longitude, required: true },
  color: { ...text, match: /^#[\da-f]{6}$/i },
  photo: { ...photoKey, required: true },
  game: text,
  film: text,
  video: { ...text, match: /^[\w-]{11}$/ },
  visitMinutes,
  // L'indice de chaque balade correspond à une des trois propositions du planificateur.
  places: {
    type: [placeSchema],
    required: true,
    castNonArrays: false,
    validate: {
      validator: places => places.length === 3 && places.every(Boolean),
      message: "Une ville doit proposer trois balades.",
    },
  },
}, { timestamps: true });

export const City = model("City", citySchema);
