import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { catalogRoutes } from "./routes/catalogRoutes.js";
import { healthRoutes } from "./routes/healthRoutes.js";
import { createJourneyRoutes } from "./routes/journeyRoutes.js";

/**
 * Configure les échanges avec le client et associe chaque préfixe d’URL à un routeur.
 * Le serveur et les tests choisissent ensuite le port sur lequel écouter.
 */
export function createApp({ clientUrl }) {
  const app = express();

  // CORS indique au navigateur comment le frontend peut lire les réponses de cette API.
  app.use(cors({
    origin: clientUrl, // Origine autorisée à lire les réponses, port compris.
    credentials: true, // Autorise le frontend à lire la réponse quand la requête inclut le cookie.
    // Le frontend lit ces en-têtes pour détecter un changement depuis la dernière consultation.
    exposedHeaders: ["X-Catalog-Version", "X-Planner-Version", "ETag"],
  }));
  // Express ajoute le préfixe aux chemins déclarés dans chaque routeur.
  app.use("/api", healthRoutes); // /health devient /api/health.
  app.use("/api", catalogRoutes); // /cities devient /api/cities.
  // Le routeur reçoit aussi l’origine du client pour vérifier les requêtes PUT et DELETE.
  app.use("/api/journeys", createJourneyRoutes(clientUrl));
  // Une requête sans route correspondante arrive dans notFound. Les exceptions passent directement à errorHandler.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
