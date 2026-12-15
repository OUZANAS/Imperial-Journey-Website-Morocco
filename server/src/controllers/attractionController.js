import { Attraction } from "../models/Attraction.js";
import { catalogVersion, findAttraction, listAttractions } from "../services/catalog.js";

const cities = Attraction.schema.path("citySlug").enumValues;
const categories = Attraction.schema.path("category").enumValues;
const slugPattern = Attraction.schema.path("slug").options.match;

function normalize(value) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export async function getAttractions(request, response) {
  const filters = {};
  for (const [key, value] of Object.entries(request.query)) {
    if (key !== "city" && key !== "category") {
      return response.status(400).json({ error: "Supported filters are city and category" });
    }
    if (typeof value !== "string" || !value.trim()) {
      return response.status(400).json({ error: `Provide one non-empty ${key} filter` });
    }
    const choices = key === "city" ? cities : categories;
    const normalized = normalize(value);
    const match = choices.find(choice => normalize(choice) === normalized);
    if (!match) return response.status(400).json({ error: `Unknown ${key} filter` });
    filters[key === "city" ? "citySlug" : "category"] = match;
  }
  const attractions = await listAttractions(filters);
  response.set("X-Catalog-Version", String(catalogVersion)).json(attractions);
}

export async function getAttraction(request, response) {
  const parts = request.params.id.split(":");
  if (parts.length !== 2 || !parts.every(part => slugPattern.test(part))) {
    return response.status(400).json({ error: "Invalid attraction ID" });
  }
  const attraction = await findAttraction(parts[0], parts[1]);
  if (!attraction) return response.status(404).json({ error: "Attraction not found" });
  response.set("X-Catalog-Version", String(catalogVersion)).json(attraction);
}
