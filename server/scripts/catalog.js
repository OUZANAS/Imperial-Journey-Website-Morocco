import { isDeepStrictEqual } from "node:util";
import cityData from "../../shared/data/cities.json" with { type: "json" };
import attractionData from "../../shared/data/attractions.json" with { type: "json" };
import { City } from "../src/models/City.js";
import { Attraction } from "../src/models/Attraction.js";

/** Identifie un guide par son slug pour pouvoir le mettre à jour lors du prochain import. */
const cityKey = ({ slug }) => ({ slug });
/** Ajoute la ville à la clé du lieu car deux villes peuvent utiliser le même slug pour un lieu. */
const attractionKey = ({ citySlug, slug }) => ({ citySlug, slug });

// seed.js reconnaît ce type d’erreur pour afficher la fiche à corriger dans les données source.
export class CatalogError extends Error {}

/** Compare les champs fournis, y compris les balades imbriquées, en ignorant les autres champs du document. */
function matches(document, fields) {
  // every() exige l’égalité de tous les champs attendus. isDeepStrictEqual compare aussi le contenu des tableaux.
  return Object.entries(fields).every(([key, value]) => isDeepStrictEqual(document[key], value));
}

/** Attribue l’ordre d’affichage du fichier JSON, valide chaque fiche avec Mongoose et rejette les clés en double. */
async function prepareRows(Model, source, keyOf) {
  const keys = new Set();
  const rows = [];
  for (const entry of source) {
    // La première fiche reçoit la position 1. Copier l’entrée garde le fichier source intact en mémoire.
    const row = { ...entry, displayOrder: rows.length + 1 };
    // Avec strict: "throw", une faute dans un nom de champ interrompt l’import.
    const document = new Model(row, undefined, { strict: "throw" });
    // Déclenche les vérifications du schéma, y compris pre("validate"), sans enregistrer le document.
    await document.validate();
    // Deux objets distincts sont différents pour un Set. Leur clé sérialisée permet de comparer leurs valeurs.
    const key = JSON.stringify(keyOf(row));
    // Une conversion de type ou un espace supprimé par Mongoose signale une source à corriger.
    if (!matches(document.toObject(), row)) {
      throw new CatalogError(`Check whitespace or field types for ${Model.modelName} ${key}`);
    }
    // Rejette les doublons du fichier avant de soumettre des écritures aux index uniques de MongoDB.
    if (keys.has(key)) throw new CatalogError(`Duplicate ${Model.modelName} key ${key}`);
    keys.add(key);
    rows.push(row);
  }
  return rows;
}

/** Prépare les deux lots avant toute écriture et vérifie que chaque lieu renvoie à un guide présent dans le lot. */
export async function prepareCatalog(cities = cityData, attractions = attractionData) {
  const guides = await prepareRows(City, cities, cityKey);
  const directory = await prepareRows(Attraction, attractions, attractionKey);
  // Un slug autorisé par le schéma peut manquer dans le fichier des villes à importer.
  const slugs = new Set(guides.map(city => city.slug));
  for (const entry of directory) {
    if (!slugs.has(entry.citySlug)) throw new CatalogError(`Missing city for ${entry.slug}`);
  }
  if (!guides.length || !directory.length) throw new CatalogError("Empty catalog");
  // Chaque lot associe le modèle à ses fiches validées et à la fonction qui construit son filtre de recherche.
  return [
    { Model: City, rows: guides, keyOf: cityKey },
    { Model: Attraction, rows: directory, keyOf: attractionKey },
  ];
}

/**
 * Compare le catalogue aux documents existants et prépare les insertions et mises à jour pour bulkWrite.
 * Une fiche inchangée conserve sa date de modification. Une position déjà prise par une autre fiche bloque l’import.
 */
export function planUpserts({ Model, rows, keyOf }, existing) {
  const operations = [];
  for (const row of rows) {
    // Pour une ville, le filtre contient slug. Pour un lieu, il contient aussi citySlug.
    const filter = keyOf(row);
    const current = existing.find(doc => matches(doc, filter));
    // Le document trouvé par son identité et celui qui occupe la position demandée doivent coïncider.
    const occupant = existing.find(doc => doc.displayOrder === row.displayOrder);
    if (occupant && occupant !== current) {
      throw new CatalogError(`${Model.modelName} displayOrder ${row.displayOrder} belongs to another record`);
    }
    if (current && matches(current, row)) continue; // Évite une écriture inutile à chaque nouvel import.
    const fields = { ...row };
    // La clé sert à retrouver le document. Seuls les autres champs fournis peuvent être modifiés par $set.
    for (const key of Object.keys(filter)) delete fields[key];
    // upsert met à jour la fiche trouvée ou la crée à partir du filtre et des champs de $set.
    operations.push({ updateOne: { filter, update: { $set: fields }, upsert: true } });
  }
  return operations;
}
