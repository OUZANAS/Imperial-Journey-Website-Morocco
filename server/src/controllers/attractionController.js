import { Attraction } from "../models/Attraction.js";
import { catalogVersion, findAttraction, listAttractions } from "../services/catalog.js";

// enumValues reprend les villes et les catégories autorisées directement depuis le modèle.
const cities = Attraction.schema.path("citySlug").enumValues;
const categories = Attraction.schema.path("category").enumValues;
// Le même motif sert à valider les slugs dans l’URL et dans les documents MongoDB.
const slugPattern = Attraction.schema.path("slug").options.match;

/** Ignore la casse, les accents et les espaces autour du filtre pour faire correspondre « Fès » à « fes ». */
function normalize(value) {
  // NFD sépare le « è » en une lettre et un accent. replace() retire ensuite les accents.
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

/** Valide les filtres de l’URL puis renvoie les lieux qui satisfont tous les critères fournis. */
export async function getAttractions(request, response) {
  const filters = {}; // Sans paramètres, le filtre vide sélectionne tout le répertoire.
  // Object.entries donne une paire par paramètre, par exemple ["city", "Fès"].
  for (const [key, value] of Object.entries(request.query)) {
    // Seuls les champs prévus par cette route peuvent entrer dans la requête MongoDB.
    if (key !== "city" && key !== "category") {
      return response.status(400).json({ error: "Supported filters are city and category" });
    }
    // Un paramètre répété peut donner un tableau. Une chaîne d’espaces devient vide après trim().
    if (typeof value !== "string" || !value.trim()) {
      return response.status(400).json({ error: `Provide one non-empty ${key} filter` });
    }
    const choices = key === "city" ? cities : categories;
    const normalized = normalize(value);
    // find() restitue l’orthographe du modèle, par exemple « Monument » pour le filtre « monument ».
    const match = choices.find(choice => normalize(choice) === normalized);
    if (!match) return response.status(400).json({ error: `Unknown ${key} filter` });
    // Le paramètre « city » de l’URL correspond au champ « citySlug » dans MongoDB.
    filters[key === "city" ? "citySlug" : "category"] = match;
  }
  // MongoDB combine les critères. Une recherche valide sans résultat renvoie un tableau vide.
  const attractions = await listAttractions(filters);
  response.set("X-Catalog-Version", String(catalogVersion)).json(attractions);
}

/** Décompose l’identifiant public (par exemple « fes:bab-boujloud ») pour chercher le lieu dans la bonne ville. */
export async function getAttraction(request, response) {
  const parts = request.params.id.split(":");
  // every() exige deux slugs valides avant la recherche. Un identifiant mal formé produit une erreur 400.
  if (parts.length !== 2 || !parts.every(part => slugPattern.test(part))) {
    return response.status(400).json({ error: "Invalid attraction ID" });
  }
  // Le premier slug désigne la ville, le second le lieu. Une paire valide mais absente donne une erreur 404.
  const attraction = await findAttraction(parts[0], parts[1]);
  if (!attraction) return response.status(404).json({ error: "Attraction not found" });
  response.set("X-Catalog-Version", String(catalogVersion)).json(attraction);
}
