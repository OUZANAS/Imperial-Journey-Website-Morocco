import { catalogVersion, findCity, listCities } from "../services/catalog.js";

export async function getCities(_request, response) {
  const cities = await listCities();
  response.set("X-Catalog-Version", String(catalogVersion)).json(cities);
}

export async function getCity(request, response) {
  const city = await findCity(request.params.slug);
  if (!city) return response.status(404).json({ error: "City not found" });
  response.set("X-Catalog-Version", String(catalogVersion)).json(city);
}
