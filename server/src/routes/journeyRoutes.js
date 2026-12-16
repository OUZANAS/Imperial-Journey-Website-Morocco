import { Router, json } from "express";
import {
  deleteCurrentJourney, getCurrentJourney, optimizeJourney, putCurrentJourney,
} from "../controllers/journeyController.js";

/** Crée le routeur de /api/journeys en utilisant l’URL du client pour contrôler les écritures. */
export function createJourneyRoutes(clientUrl) {
  const routes = Router();
  // Place les préférences reçues en JSON dans request.body et limite le corps de la requête à 4 Ko.
  const parseJson = json({ limit: "4kb" });

  // Toutes les réponses de ce routeur concernent un visiteur et doivent rester hors du cache.
  routes.use((_request, response, next) => {
    response.set("Cache-Control", "private, no-store");
    next(); // Laisse Express rechercher la route correspondant à la méthode et au chemin demandés.
  });

  /** Contrôle l’origine des requêtes PUT et DELETE avant de modifier le voyage du visiteur. */
  function checkOrigin(request, response, next) {
    const origin = request.get("Origin");
    // Certains clients HTTP omettent Origin. Seule une origine fournie et différente entraîne un refus.
    if (origin && origin !== clientUrl) {
      // Le return empêche de poursuivre jusqu’au contrôleur après l’envoi de l’erreur.
      return response.status(403).json({ error: "Origin not allowed" });
    }
    next();
  }

  // Express exécute les traitements de gauche à droite. Seuls POST et PUT attendent un corps JSON.
  routes.post("/optimize", parseJson, optimizeJourney); // Calcule les propositions sans les enregistrer.
  routes.get("/current", getCurrentJourney); // Le cookie suffit pour retrouver le voyage.
  // Pour une sauvegarde, vérifie l’origine avant de lire le JSON et de créer ou remplacer le voyage.
  routes.put("/current", checkOrigin, parseJson, putCurrentJourney);
  // Pour une suppression, le cookie identifie le voyage et If-Match peut préciser sa révision.
  routes.delete("/current", checkOrigin, deleteCurrentJourney);
  return routes;
}
