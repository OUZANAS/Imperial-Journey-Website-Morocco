import { buildPlans } from "../../../shared/planner.mjs";
import { ApiError } from "../errors.js";
import { citySlug } from "../models/fields.js";
import { catalogVersion, listCities } from "./catalog.js";

// Cette version identifie les règles de calcul utilisées pour produire les propositions.
export const plannerVersion = 1;
// Le Set permet de vérifier chaque ville avec has() en réutilisant la liste du schéma.
const supported = new Set(citySlug.enum);
const tripFields = ["start", "days", "stops", "stay"];
// La sauvegarde accepte les mêmes préférences que le calcul, plus le choix et les versions affichées.
const saveFields = [...tripFields, "selectedOption", "catalogVersion", "plannerVersion"];

/**
 * Vérifie les choix du visiteur avant toute lecture en base et renvoie les paramètres du calcul.
 * Lors d’une sauvegarde, vérifie aussi l’option choisie et les versions éventuellement fournies.
 */
export function parseTrip(body, { saving = false } = {}) {
  // Le serveur calcule lui-même la distance et les étapes. Le client ne peut pas les imposer.
  const fields = saving ? saveFields : tripFields;
  // Object.keys énumère les champs reçus. some() arrête la recherche dès qu’un champ inconnu apparaît.
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => !fields.includes(key))) {
    throw new ApiError(400, "Invalid trip fields");
  }
  // Sans sélection de villes ni demande de séjour fixe, le planificateur choisit les destinations.
  const { start, days, stops = [], stay = false } = body;
  if (!supported.has(start)) throw new ApiError(400, "Unknown departure city");
  // Number.isInteger rejette aussi bien les fractions que les nombres envoyés sous forme de texte.
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new ApiError(400, "Days must be an integer from 1 to 30");
  }
  // Le départ exige aussi une journée. Trois jours permettent donc deux villes supplémentaires au maximum.
  // Le Set élimine les doublons. Sa taille doit égaler le nombre de destinations plus la ville de départ.
  if (!Array.isArray(stops) || stops.length >= supported.size || stops.length >= days ||
      stops.some(city => !supported.has(city)) || new Set([start, ...stops]).size !== stops.length + 1) {
    throw new ApiError(400, "Choose distinct stops and allow at least one day per city");
  }
  // Avec stay à true, le visiteur passe tous les jours dans la ville de départ.
  if (typeof stay !== "boolean" || (stay && stops.length)) {
    throw new ApiError(400, "A single-city stay cannot include other stops");
  }
  if (saving) {
    // Les trois propositions sont rangées dans un tableau. L’option 1 désigne donc la deuxième.
    if (![0, 1, 2].includes(body.selectedOption)) {
      throw new ApiError(400, "Expected selectedOption 0, 1 or 2");
    }
    // Une version fournie mais dépassée impose de recalculer les propositions avant de sauvegarder.
    if ((body.catalogVersion !== undefined && body.catalogVersion !== catalogVersion) ||
        (body.plannerVersion !== undefined && body.plannerVersion !== plannerVersion)) {
      throw new ApiError(409, "Catalog or planner changed. Refresh the proposals.");
    }
  }
  // Le choix de la proposition intervient après le calcul. Il reste dans le contrôleur.
  return { start, days, stops, stay };
}

/** Charge les guides depuis MongoDB, les indexe par slug et confie le calcul des trois parcours à buildPlans. */
export async function planTrip(trip) {
  const guides = await listCities();
  // Chaque paire [slug, guide] devient une entrée accessible par cities[slug].
  // L’ordre du catalogue est conservé pour départager les trajets de même distance.
  const cities = Object.fromEntries(guides.map(city => [city.slug, city]));
  // Le nombre de guides seul ne garantit pas que chaque ville attendue soit présente.
  if (guides.length !== supported.size || [...supported].some(slug => {
    const city = cities[slug];
    // Le calcul utilise les coordonnées pour les distances et une balade par proposition.
    return !city || !Number.isFinite(city.lat) || !Number.isFinite(city.lon) ||
      city.places?.length !== 3 || city.places.some(place => !place?.name || !place.description);
  })) {
    // Les préférences sont valides mais les données nécessaires au calcul manquent côté serveur.
    throw new ApiError(503, "City catalog unavailable");
  }
  // L’algorithme de shared/planner.mjs travaille en mémoire à partir des guides déjà chargés.
  return buildPlans(trip, cities);
}
