import mongoose from "mongoose";
import { ApiError } from "../errors.js";

/**
 * Traduit les erreurs de l’API, d’Express et de MongoDB en réponses HTTP au format JSON.
 * Une erreur inattendue produit un message générique pour garder les détails techniques côté serveur.
 * Express reconnaît ce middleware à ses quatre paramètres, même si _request reste inutilisé.
 */
export function errorHandler(error, _request, response, next) {
  // Si la réponse a déjà commencé, transmet l’erreur à Express pour éviter un second envoi des en-têtes.
  if (response.headersSent) return next(error);
  // Les services lèvent une ApiError avec un statut et un message déjà destinés au visiteur.
  if (error instanceof ApiError) {
    return response.status(error.status).json({ error: error.message });
  }
  // Le lecteur JSON peut interrompre la requête avant même que le contrôleur reçoive request.body.
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "Invalid JSON" });
  }
  if (error.type === "entity.too.large") { // La limite de 4 Ko vient du routeur des voyages.
    return response.status(413).json({ error: "Request body too large" });
  }
  if (error.status === 415) { // Le serveur ne sait pas décoder le corps reçu.
    return response.status(415).json({ error: "Unsupported body encoding" });
  }
  // Entre la lecture et la sauvegarde, un autre onglet a pu modifier ou supprimer le voyage.
  if (error instanceof mongoose.Error.VersionError || error instanceof mongoose.Error.DocumentNotFoundError) {
    return response.status(409).json({ error: "Journey changed. Reload the saved trip." });
  }
  // Express peut échouer au décodage d’un paramètre d’URL mal encodé avant d’appeler le contrôleur.
  if (error instanceof URIError) {
    return response.status(400).json({ error: "Invalid URL encoding" });
  }

  // Les pannes du pilote et le dépassement de maxTimeMS (code 50) rendent le service indisponible.
  const { mongo } = mongoose;
  if (error instanceof mongo.MongoNotConnectedError ||
      error instanceof mongo.MongoNetworkError ||
      error instanceof mongo.MongoServerSelectionError ||
      error instanceof mongo.MongoTopologyClosedError ||
      (error instanceof mongo.MongoServerError && error.code === 50)) {
    return response.status(503).json({ error: "Database unavailable" });
  }

  // Conserve le type de l’erreur dans le journal du serveur et renvoie un message neutre au navigateur.
  console.error("Unexpected API error", error.name);
  response.status(500).json({ error: "Internal server error" });
}
