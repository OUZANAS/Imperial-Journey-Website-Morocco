import { requireDatabase } from "../config/db.js";
import { City } from "../models/City.js";
import { Attraction } from "../models/Attraction.js";

// Version commune aux deux listes du catalogue publié.
export const catalogVersion = 1;

// Projections explicites pour ne publier que les données des guides et du répertoire.
const cityFields = "-_id slug displayOrder name arabic heading region intro lat lon color photo game film video visitMinutes places.name places.description";
const attractionFields = "-_id citySlug slug displayOrder name description category photo lat lon visitMinutes estimatedCostMAD";

function read(query) {
  requireDatabase();
  return query.lean().maxTimeMS(3000).exec();
}

export function listCities() {
  return read(City.find({}, cityFields).sort({ displayOrder: 1 }));
}

export function findCity(slug) {
  return read(City.findOne({ slug }, cityFields));
}

// La paire ville/lieu est unique, même après un réensemencement sur une autre base.
function publicAttraction(entry) {
  return { id: `${entry.citySlug}:${entry.slug}`, ...entry };
}

export async function listAttractions(filters) {
  const entries = await read(Attraction.find(filters, attractionFields).sort({ displayOrder: 1 }));
  return entries.map(publicAttraction);
}

export async function findAttraction(citySlug, slug) {
  const entry = await read(Attraction.findOne({ citySlug, slug }, attractionFields));
  return entry && publicAttraction(entry);
}
