import mongoose from "mongoose";
import { mongoUri } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import { City } from "../src/models/City.js";
import { Attraction } from "../src/models/Attraction.js";
import { Journey } from "../src/models/Journey.js";

// Ce script doit connaître la base cible avant de créer les collections et leurs index.
if (!mongoUri) throw new Error("Set MONGODB_URI in server/.env before running db:init.");

try {
  await connectDatabase(mongoUri); // Ici initialize garde sa valeur par défaut, true.
  // init() crée les collections et les index manquants sans supprimer les index existants.
  for (const Model of [City, Attraction, Journey]) {
    await Model.init();
    // Affiche les index réellement présents en base et une estimation du nombre de documents.
    const indexes = await Model.collection.indexes();
    // Cette estimation utilise les métadonnées de la collection et évite de parcourir tous les documents.
    const count = await Model.estimatedDocumentCount();
    console.log(`${Model.collection.name} · ${count} documents · ${indexes.map(index => index.name).join(", ")}`);
  }
} catch (error) {
  console.error("Could not initialize MongoDB models. Check the connection and index definitions.", error.name, error.code ?? "");
  process.exitCode = 1; // Indique à npm que db:init a échoué.
} finally {
  // finally s’exécute aussi quand la connexion ou la création d’un index a échoué.
  await mongoose.disconnect();
}
