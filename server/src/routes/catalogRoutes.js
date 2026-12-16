import { Router } from "express";
import { getCities, getCity } from "../controllers/cityController.js";
import { getAttractions, getAttraction } from "../controllers/attractionController.js";

// app.js monte ce groupe de routes sous /api. Express appellera la fonction associée à chaque requête GET.
export const catalogRoutes = Router();

catalogRoutes.get("/cities", getCities);
// Dans /api/cities/fes, Express place « fes » dans request.params.slug.
catalogRoutes.get("/cities/:slug", getCity);
// Les filtres facultatifs de /api/attractions?city=fes&category=Monument arrivent dans request.query.
catalogRoutes.get("/attractions", getAttractions);
// Le paramètre id contient les deux slugs du lieu, par exemple « fes:bab-boujloud ».
catalogRoutes.get("/attractions/:id", getAttraction);
