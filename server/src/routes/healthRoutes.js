import { Router } from "express";
import { getHealth, getReadiness } from "../controllers/healthController.js";

export const healthRoutes = Router();

// Les deux routes restent accessibles pendant les tentatives de connexion à MongoDB.
healthRoutes.get("/health", getHealth); // Le processus Express répond-il aux requêtes HTTP ?
healthRoutes.get("/ready", getReadiness); // Le serveur peut-il aussi interroger la base ?
