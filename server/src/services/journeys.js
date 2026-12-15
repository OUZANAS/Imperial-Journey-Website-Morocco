import { createHash, randomBytes } from "node:crypto";
import { requireDatabase } from "../config/db.js";
import { ApiError } from "../errors.js";
import { Journey } from "../models/Journey.js";
import { catalogVersion } from "./catalog.js";
import { planTrip, plannerVersion } from "./planner.js";

const lifetime = 365 * 24 * 60 * 60 * 1000;
const digest = value => createHash("sha256").update(value).digest("hex");

export function journeyTag(journey) {
  return `"${digest(journey.id + ":" + journey.revision)}"`;
}

// Une correction dans les guides peut changer la comparaison entre deux publications.
export function previewTag(plans) {
  return `"${digest(JSON.stringify(plans))}"`;
}

export async function currentJourney(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  requireDatabase();
  return Journey.findOne({ ownerDigest: digest(token), expiresAt: { $gt: new Date() } })
    .maxTimeMS(3000).exec();
}

export async function saveJourney(existing, trip, selectedOption, expectedPreview) {
  // Seul le serveur choisit l'identité et calcule les étapes à enregistrer.
  const plans = await planTrip(trip);
  if (expectedPreview !== undefined && expectedPreview !== previewTag(plans)) {
    throw new ApiError(409, "Itineraries changed. Refresh the proposals.");
  }
  const plan = plans[selectedOption];
  const token = existing ? undefined : randomBytes(32).toString("hex");
  const journey = existing ?? new Journey({ ownerDigest: digest(token) });
  journey.set({ ...trip, selectedOption, ...plan, catalogVersion, plannerVersion });
  if (journey.isNew || journey.isModified()) {
    journey.expiresAt = new Date(Date.now() + lifetime);
    await journey.save();
  }
  return { journey, token };
}

export async function removeJourney(journey) {
  if (!journey) return;
  const result = await Journey.deleteOne({ _id: journey._id, revision: journey.revision });
  if (!result.deletedCount) throw new ApiError(409, "Journey changed. Reload the saved trip.");
}
