import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Utiliser server/.env même si Node est lancé depuis la racine du projet.
dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)), quiet: true });

export const port = Number(process.env.PORT || 5000);
export const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
export const mongoUri = process.env.MONGODB_URI?.trim();
