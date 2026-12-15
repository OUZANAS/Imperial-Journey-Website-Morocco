import { model, Schema } from "mongoose";
import { citySlug, placeSchema, text } from "./fields.js";

const day = { type: Number, required: true, min: 1, max: 30, validate: Number.isInteger };
const version = { type: Number, required: true, default: 1, min: 1, validate: Number.isSafeInteger };

const legSchema = new Schema({
  city: citySlug,
  first: day,
  last: day,
  place: { type: placeSchema, required: true },
}, { _id: false });

const journeySchema = new Schema({
  ownerDigest: {
    type: String,
    required: true,
    match: /^[a-f0-9]{64}$/,
    immutable: true,
    unique: true,
    select: false,
  },
  // Choix du visiteur, dans l'ordre d'origine du lien partagé.
  start: citySlug,
  days: day,
  stops: { type: [citySlug], required: true, default: [], castNonArrays: false },
  stay: { type: Boolean, required: true, default: false },
  selectedOption: { type: Number, required: true, enum: [0, 1, 2] },
  // Copie de la proposition choisie, indépendante des futures modifications du guide.
  title: text,
  distance: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  legs: { type: [legSchema], required: true, castNonArrays: false },
  catalogVersion: version,
  plannerVersion: version,
  expiresAt: { type: Date, expires: 0 },
}, {
  timestamps: true,
  versionKey: "revision",
  optimisticConcurrency: true,
  toJSON: {
    transform(_doc, result) {
      delete result._id;
      delete result.ownerDigest;
    },
  },
});

journeySchema.pre("validate", function () {
  const { start, days, stops, stay, legs, distance } = this;
  if (!stops || !legs) return; // Les champs obligatoires ont leurs propres validateurs.

  const requested = new Set([start, ...stops]);
  if (requested.size !== stops.length + 1 || stops.length >= days || (stay && stops.length)) {
    this.invalidate("stops", "Les étapes choisies ne sont pas compatibles avec le séjour.");
  }

  if (!legs.length || legs.some(leg => !leg)) {
    return this.invalidate("legs", "Le voyage doit contenir des étapes complètes.");
  }

  const route = new Set(legs.map(leg => leg.city));
  if (legs[0].city !== start || route.size !== legs.length || (stay && legs.length !== 1)) {
    this.invalidate("legs", "Le trajet doit respecter le départ et ne pas répéter de ville.");
  }
  if (stops.length && (route.size !== requested.size || stops.some(city => !route.has(city)))) {
    this.invalidate("legs", "Le trajet doit inclure exactement les villes demandées.");
  }
  if ((legs.length === 1) !== (distance === 0)) {
    this.invalidate("distance", "Seul un séjour dans une ville a une distance nulle.");
  }

  let nextDay = 1;
  for (const leg of legs) {
    if (leg.first !== nextDay || leg.last < leg.first) {
      return this.invalidate("legs", "Les jours des étapes doivent se suivre sans interruption.");
    }
    nextDay = leg.last + 1;
  }
  if (nextDay !== days + 1) {
    this.invalidate("legs", "Le programme doit couvrir toute la durée du voyage.");
  }
});

export const Journey = model("Journey", journeySchema);
