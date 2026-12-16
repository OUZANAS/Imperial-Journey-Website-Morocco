import { parse } from "cookie";
import { ApiError } from "../errors.js";
import { catalogVersion } from "../services/catalog.js";
import { currentJourney, journeyTag, previewTag, removeJourney, saveJourney } from "../services/journeys.js";
import { parseTrip, planTrip, plannerVersion } from "../services/planner.js";

const cookieName = "rihla.journey";
const cookieOptions = {
  path: "/api/journeys/current", // Le navigateur n’envoie pas ce cookie à la route /optimize.
  httpOnly: true, // Le navigateur joint le cookie aux requêtes sans l’exposer à document.cookie.
  sameSite: "lax", // Limite l’envoi du cookie lors des requêtes provenant d’un autre site.
  secure: process.env.NODE_ENV === "production", // En production, le cookie exige une connexion HTTPS.
};

/** Lit le jeton du voyage dans les cookies reçus ou renvoie undefined si le cookie est absent. */
function readToken(request) {
  // parse() transforme l’en-tête Cookie en objet. Sans en-tête, la chaîne vide donne un objet vide.
  return parse(request.headers.cookie ?? "")[cookieName];
}

/**
 * Vérifie les conditions envoyées par le navigateur avant une écriture.
 * If-Match exige la révision indiquée (« * » accepte toute révision existante).
 * If-None-Match avec « * » réserve la création au cas où aucun voyage n’existe.
 */
function checkRevision(request, journey) {
  // Le navigateur renvoie dans If-Match l’ETag reçu lors de sa dernière lecture du voyage.
  const expected = request.get("If-Match");
  // Un autre onglet a pu supprimer le voyage ou enregistrer une nouvelle révision depuis cette lecture.
  if (expected && (!journey || (expected !== "*" && expected !== journeyTag(journey)))) {
    throw new ApiError(412, "Journey changed. Reload the saved trip.");
  }
  // Une première sauvegarde ne doit pas remplacer un voyage créé entre-temps.
  if (request.get("If-None-Match") === "*" && journey) {
    throw new ApiError(412, "A saved journey already exists.");
  }
}

/** Valide les préférences et renvoie trois propositions avec leur empreinte, sans enregistrer de voyage. */
export async function optimizeJourney(request, response) {
  // parseTrip rejette les préférences invalides avant que planTrip ne charge les guides.
  const plans = await planTrip(parseTrip(request.body));
  // Le client renverra cette empreinte dans X-Preview-ETag au moment de sauvegarder son choix.
  response.set("ETag", previewTag(plans));
  // Les données du catalogue et l’algorithme peuvent évoluer indépendamment.
  response.set("X-Catalog-Version", String(catalogVersion));
  response.set("X-Planner-Version", String(plannerVersion));
  response.json(plans);
}

/** Renvoie le voyage associé au cookie avec son ETag, ou null si aucun voyage actif ne correspond. */
export async function getCurrentJourney(request, response) {
  // Le service identifie le voyage à partir du cookie, sans demander d’identifiant dans l’URL.
  const journey = await currentJourney(readToken(request));
  if (journey) response.set("ETag", journeyTag(journey));
  // Pour un nouveau visiteur, null avec le statut 200 indique qu’aucun voyage n’est enregistré.
  response.json(journey);
}

/** Traite « Garder ce voyage » et renvoie le voyage créé (201) ou mis à jour (200) avec son cookie. */
export async function putCurrentJourney(request, response) {
  // Le mode saving vérifie aussi selectedOption, que le client envoie uniquement après avoir choisi un parcours.
  const trip = parseTrip(request.body, { saving: true });
  const previousToken = readToken(request);
  // Avec un voyage existant, le service réutilisera le même document et le même cookie.
  const existing = await currentJourney(previousToken);
  // La révision concerne le voyage déjà enregistré. X-Preview-ETag concerne les propositions affichées.
  checkRevision(request, existing);
  const { journey, token } = await saveJourney(
    existing, trip, request.body.selectedOption, request.get("X-Preview-ETag"),
  );
  // À la mise à jour, token vaut undefined. On reprend le jeton précédent et l’expiration du document sauvegardé.
  response.cookie(cookieName, token ?? previousToken, { ...cookieOptions, expires: journey.expiresAt });
  // Le prochain PUT ou DELETE pourra vérifier cette nouvelle révision via If-Match.
  response.set("ETag", journeyTag(journey));
  response.status(existing ? 200 : 201).json(journey);
}

/** Traite « Retirer ce voyage » et conserve le cookie si la suppression échoue pour permettre un nouvel essai. */
export async function deleteCurrentJourney(request, response) {
  const journey = await currentJourney(readToken(request));
  // En cas de révision périmée, checkRevision lève une erreur avant toute suppression.
  checkRevision(request, journey);
  await removeJourney(journey);
  // Réutilise le chemin du cookie initial pour que le navigateur efface le bon cookie.
  response.clearCookie(cookieName, cookieOptions);
  response.status(204).end(); // Une suppression réussie ne renvoie aucun corps JSON.
}
