import { buildPlans } from "../../../shared/planner.mjs";
import { ApiError } from "../errors.js";
import { citySlug } from "../models/fields.js";
import { catalogVersion, listCities } from "./catalog.js";

export const plannerVersion = 1;
const supported = new Set(citySlug.enum);
const tripFields = ["start", "days", "stops", "stay"];
const saveFields = [...tripFields, "selectedOption", "catalogVersion", "plannerVersion"];

export function parseTrip(body, { saving = false } = {}) {
  const fields = saving ? saveFields : tripFields;
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => !fields.includes(key))) {
    throw new ApiError(400, "Invalid trip fields");
  }
  const { start, days, stops = [], stay = false } = body;
  if (!supported.has(start)) throw new ApiError(400, "Unknown departure city");
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new ApiError(400, "Days must be an integer from 1 to 30");
  }
  if (!Array.isArray(stops) || stops.length >= supported.size || stops.length >= days ||
      stops.some(city => !supported.has(city)) || new Set([start, ...stops]).size !== stops.length + 1) {
    throw new ApiError(400, "Choose distinct stops and allow at least one day per city");
  }
  if (typeof stay !== "boolean" || (stay && stops.length)) {
    throw new ApiError(400, "A single-city stay cannot include other stops");
  }
  if (saving) {
    if (![0, 1, 2].includes(body.selectedOption)) {
      throw new ApiError(400, "Expected selectedOption 0, 1 or 2");
    }
    if ((body.catalogVersion !== undefined && body.catalogVersion !== catalogVersion) ||
        (body.plannerVersion !== undefined && body.plannerVersion !== plannerVersion)) {
      throw new ApiError(409, "Catalog or planner changed. Refresh the proposals.");
    }
  }
  return { start, days, stops, stay };
}

export async function planTrip(trip) {
  const guides = await listCities();
  // Conserver l'ordre du catalogue qui départage les trajets de même distance.
  const cities = Object.fromEntries(guides.map(city => [city.slug, city]));
  if (guides.length !== supported.size || [...supported].some(slug => {
    const city = cities[slug];
    return !city || !Number.isFinite(city.lat) || !Number.isFinite(city.lon) ||
      city.places?.length !== 3 || city.places.some(place => !place?.name || !place.description);
  })) {
    throw new ApiError(503, "City catalog unavailable");
  }
  return buildPlans(trip, cities);
}
