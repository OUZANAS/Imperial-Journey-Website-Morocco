import { createHash, randomBytes } from "node:crypto";
import { requireDatabase } from "../config/db.js";
import { ApiError } from "../errors.js";
import { Journey } from "../models/Journey.js";
import { catalogVersion } from "./catalog.js";
import { planTrip, plannerVersion } from "./planner.js";

const lifetime = 365 * 24 * 60 * 60 * 1000; // Convertit 365 jours en millisecondes pour les ajouter à Date.now().

/** Calcule une empreinte SHA-256 en hexadécimal pour identifier un jeton ou une version de données. */
const digest = value => createHash("sha256").update(value).digest("hex");

/** Crée un ETag à partir de l’identifiant et de la révision du voyage pour détecter une modification concurrente. */
export function journeyTag(journey) {
  // Deux voyages peuvent avoir la même révision. L’identifiant les distingue dans l’empreinte.
  return `"${digest(journey.id + ":" + journey.revision)}"`;
}

/** Calcule une empreinte des trois propositions pour détecter un changement entre l’affichage et la sauvegarde. */
export function previewTag(plans) {
  // JSON.stringify inclut aussi les étapes et les balades. Une correction de texte modifie donc l’empreinte.
  return `"${digest(JSON.stringify(plans))}"`;
}

/**
 * Retrouve le voyage à partir de l’empreinte du cookie et renvoie un document Mongoose modifiable ou null.
 * Le filtre sur expiresAt écarte les voyages expirés avant même que MongoDB les supprime.
 */
export async function currentJourney(token) {
  // Un jeton de 32 octets donne 64 caractères hexadécimaux. Évite une requête si le cookie manque ou est invalide.
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  requireDatabase();
  // $gt exige une date strictement postérieure à maintenant. Le document garde ses méthodes set() et save().
  return Journey.findOne({ ownerDigest: digest(token), expiresAt: { $gt: new Date() } })
    .maxTimeMS(3000).exec();
}

/**
 * Recalcule les propositions, vérifie leur empreinte si elle est fournie et sauvegarde l’option choisie.
 * Renvoie le document au contrôleur avec un nouveau jeton uniquement à la création.
 */
export async function saveJourney(existing, trip, selectedOption, expectedPreview) {
  // Repart des préférences validées pour calculer côté serveur le titre, la distance et les étapes.
  const plans = await planTrip(trip);
  // Si les propositions ont changé depuis leur affichage, le même indice peut désigner un autre trajet.
  if (expectedPreview !== undefined && expectedPreview !== previewTag(plans)) {
    throw new ApiError(409, "Itineraries changed. Refresh the proposals.");
  }
  const plan = plans[selectedOption]; // Seule la proposition retenue sera conservée en base.
  // Le navigateur conserve le jeton dans un cookie. MongoDB conserve uniquement son empreinte.
  const token = existing ? undefined : randomBytes(32).toString("hex");
  // ?? construit un document uniquement si la recherche par cookie n’a trouvé aucun voyage actif.
  const journey = existing ?? new Journey({ ownerDigest: digest(token) });
  // set() modifie le document en mémoire. Il réunit les préférences du visiteur et le résultat calculé.
  journey.set({ ...trip, selectedOption, ...plan, catalogVersion, plannerVersion });
  // Répéter une sauvegarde identique conserve la révision et la date d’expiration du voyage.
  if (journey.isNew || journey.isModified()) {
    // Le délai de conservation repart de la dernière création ou modification effective.
    journey.expiresAt = new Date(Date.now() + lifetime);
    // save() déclenche le contrôle pre("validate") de Journey.js avant l’insertion ou la mise à jour.
    await journey.save();
  }
  return { journey, token };
}

/** Supprime uniquement la révision lue par le contrôleur pour préserver une modification faite entre-temps. */
export async function removeJourney(journey) {
  if (!journey) return; // Une suppression déjà effectuée peut être répétée sans nouvelle écriture.
  // MongoDB compare l’identifiant et la révision au moment même de supprimer le document.
  const result = await Journey.deleteOne({ _id: journey._id, revision: journey.revision });
  // Zéro suppression indique que le document lu a disparu ou changé depuis la lecture.
  if (!result.deletedCount) throw new ApiError(409, "Journey changed. Reload the saved trip.");
}
