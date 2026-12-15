import mongoose from "mongoose";
import { mongoUri } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import { City } from "../src/models/City.js";
import { Attraction } from "../src/models/Attraction.js";
import { Journey } from "../src/models/Journey.js";

if (!mongoUri) throw new Error("Set MONGODB_URI in server/.env before running db:init.");

try {
  await connectDatabase(mongoUri);
  // init() crée les collections et les index manquants sans supprimer les index existants.
  for (const Model of [City, Attraction, Journey]) {
    await Model.init();
    const indexes = await Model.collection.indexes();
    const count = await Model.estimatedDocumentCount();
    console.log(`${Model.collection.name} · ${count} documents · ${indexes.map(index => index.name).join(", ")}`);
  }
} catch (error) {
  console.error("Could not initialize MongoDB models. Check the connection and index definitions.", error.name, error.code ?? "");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
