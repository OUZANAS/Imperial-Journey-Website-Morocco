import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { catalogRoutes } from "./routes/catalogRoutes.js";
import { healthRoutes } from "./routes/healthRoutes.js";
import { createJourneyRoutes } from "./routes/journeyRoutes.js";

// Les tests peuvent créer leur propre application sans démarrer le serveur de développement.
export function createApp({ clientUrl }) {
  const app = express();

  app.use(cors({
    origin: clientUrl,
    credentials: true,
    exposedHeaders: ["X-Catalog-Version", "X-Planner-Version", "ETag"],
  }));
  app.use("/api", healthRoutes);
  app.use("/api", catalogRoutes);
  app.use("/api/journeys", createJourneyRoutes(clientUrl));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
