import { isDatabaseReady } from "../config/db.js";

/** Confirme que le serveur HTTP répond, même pendant la connexion à MongoDB. */
export function getHealth(_request, response) {
  // Sans appel à status(), Express envoie ici le statut 200 avec le corps JSON.
  response.json({ status: "ok" });
}

/** Vérifie MongoDB à chaque appel et renvoie 503 si la base ne répond pas. */
export async function getReadiness(_request, response) {
  const ready = await isDatabaseReady();
  // Une réponse mise en cache pourrait encore indiquer « ready » après une panne.
  response.set("Cache-Control", "no-store");
  // return arrête le contrôleur après le 503 pour éviter l’envoi d’une seconde réponse.
  if (!ready) return response.status(503).json({ status: "unavailable" });

  response.json({ status: "ready" });
}
