import { requireDatabase } from "../config/db.js";
import { City } from "../models/City.js";
import { Attraction } from "../models/Attraction.js";

// Version commune aux deux listes du catalogue publié.
export const catalogVersion = 1;

// Ces listes de champs sont les projections MongoDB. -_id exclut l’identifiant interne, inclus par défaut.
// La notation places.name sélectionne le nom dans chaque balade intégrée au guide.
const cityFields = "-_id slug displayOrder name arabic heading region intro lat lon color photo game film video visitMinutes places.name places.description";
const attractionFields = "-_id citySlug slug displayOrder name description category photo lat lon visitMinutes estimatedCostMAD";

/** Vérifie la connexion puis exécute la requête en lecture seule. lean() renvoie des objets JavaScript simples. */
function read(query) {
  requireDatabase();
  // maxTimeMS limite le traitement côté MongoDB à 3 secondes. exec() lance la requête et renvoie sa promesse.
  return query.lean().maxTimeMS(3000).exec();
}

/** Charge les guides par ordre d’affichage, commun aux pages des villes et au planificateur. */
export function listCities() {
  // Le filtre vide sélectionne toutes les villes. Le 1 trie les positions de la plus petite à la plus grande.
  return read(City.find({}, cityFields).sort({ displayOrder: 1 }));
}

/** Cherche un seul guide par son slug unique et renvoie null si la ville est absente. */
export function findCity(slug) {
  // Avec le slug « fes », MongoDB cherche le document dont le champ slug vaut « fes ».
  return read(City.findOne({ slug }, cityFields));
}

/** Combine les slugs de la ville et du lieu pour créer un identifiant stable même si le catalogue change de base. */
function publicAttraction(entry) {
  // ...entry recopie les champs publics dans un nouvel objet sans modifier le résultat de la requête.
  return { id: `${entry.citySlug}:${entry.slug}`, ...entry };
}

/** Applique les filtres du contrôleur, trie les résultats et ajoute à chaque lieu son identifiant public. */
export async function listAttractions(filters) {
  // find() applique le filtre du contrôleur, par exemple { citySlug: "fes", category: "Monument" }.
  const entries = await read(Attraction.find(filters, attractionFields).sort({ displayOrder: 1 }));
  // map() transforme chaque fiche en conservant l’ordre et le nombre de résultats.
  return entries.map(publicAttraction);
}

/** Cherche un lieu par sa clé composée et lui donne le même identifiant public que dans la liste. */
export async function findAttraction(citySlug, slug) {
  // Les deux champs correspondent à l’index unique composé du modèle Attraction.
  const entry = await read(Attraction.findOne({ citySlug, slug }, attractionFields));
  // Si findOne() renvoie null, le contrôleur reçoit null et peut répondre 404.
  return entry && publicAttraction(entry);
}
