import { catalogVersion, findCity, listCities } from "../services/catalog.js";

/** Renvoie les guides dans l’ordre du catalogue et indique sa version dans les en-têtes HTTP. */
export async function getCities(_request, response) {
  // await attend le résultat de la requête Mongoose pendant qu’Express peut traiter d’autres requêtes.
  const cities = await listCities();
  // set() écrit la version dans un en-tête et json() envoie le tableau des villes dans le corps.
  response.set("X-Catalog-Version", String(catalogVersion)).json(cities);
}

/** Récupère le guide à partir du slug de l’URL (par exemple « fes ») ou renvoie 404 si la ville est absente. */
export async function getCity(request, response) {
  // Le paramètre :slug défini dans catalogRoutes fournit la clé de recherche du service.
  const city = await findCity(request.params.slug);
  // findOne() renvoie null si aucune fiche ne correspond. La route, elle, existe bien.
  if (!city) return response.status(404).json({ error: "City not found" });
  response.set("X-Catalog-Version", String(catalogVersion)).json(city);
}
