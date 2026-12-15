import { Router, json } from "express";
import {
  deleteCurrentJourney, getCurrentJourney, optimizeJourney, putCurrentJourney,
} from "../controllers/journeyController.js";

export function createJourneyRoutes(clientUrl) {
  const routes = Router();
  const parseJson = json({ limit: "4kb" });

  routes.use((_request, response, next) => {
    response.set("Cache-Control", "private, no-store");
    next();
  });

  function checkOrigin(request, response, next) {
    const origin = request.get("Origin");
    if (origin && origin !== clientUrl) {
      return response.status(403).json({ error: "Origin not allowed" });
    }
    next();
  }

  routes.post("/optimize", parseJson, optimizeJourney);
  routes.get("/current", getCurrentJourney);
  routes.put("/current", checkOrigin, parseJson, putCurrentJourney);
  routes.delete("/current", checkOrigin, deleteCurrentJourney);
  return routes;
}
