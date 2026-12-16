import { once } from "node:events";
import { clientUrl, mongoUri, port } from "./src/config/env.js";
import { startDatabase } from "./src/config/db.js";
import { createApp } from "./src/app.js";

// Prépare les routes et les règles d’accès du navigateur avant d’ouvrir le port HTTP.
const app = createApp({ clientUrl });

// L’écoute sur la boucle locale permet à Vite de joindre l’API sur la même machine.
const server = app.listen(port, "127.0.0.1");
// listen() démarre de façon asynchrone. On attend la confirmation avant d’afficher le port utilisé.
await once(server, "listening");
console.log(`Imperial Journey API listening on http://127.0.0.1:${server.address().port}`);

// startDatabase renvoie immédiatement une fonction d’arrêt. /api/health reste accessible pendant la connexion.
const stopDatabase = startDatabase(mongoUri);

/** Arrête d’accepter des requêtes et attend la fin des échanges HTTP avant de fermer MongoDB. */
function shutdown() {
  server.close(async () => {
    try {
      // Les dernières requêtes ont fini d’utiliser la base. On peut aussi annuler les tentatives de connexion.
      await stopDatabase();
    } catch {
      console.error("Could not close the MongoDB connection cleanly.");
      process.exitCode = 1; // Signale l’échec à la fin du processus sans interrompre le nettoyage.
    }
  });
}

// Ctrl+C envoie SIGINT. Un gestionnaire de processus peut demander l’arrêt avec SIGTERM.
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
