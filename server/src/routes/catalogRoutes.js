import { Router } from "express";
import { getCities, getCity } from "../controllers/cityController.js";
import { getAttractions, getAttraction } from "../controllers/attractionController.js";

export const catalogRoutes = Router();

catalogRoutes.get("/cities", getCities);
catalogRoutes.get("/cities/:slug", getCity);
catalogRoutes.get("/attractions", getAttractions);
catalogRoutes.get("/attractions/:id", getAttraction);
