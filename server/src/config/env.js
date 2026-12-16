import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// import.meta.url désigne ce fichier. Le chemin de server/.env reste donc valable depuis tout dossier de lancement.
dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)), quiet: true });

// Les variables d’environnement sont du texte. Number convertit le port en nombre pour app.listen().
export const port = Number(process.env.PORT || 5000);
// En développement, l’origine par défaut correspond au serveur Vite du frontend.
export const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
// Le chaînage optionnel laisse la valeur à undefined si l’URI manque. /api/health reste alors disponible.
export const mongoUri = process.env.MONGODB_URI?.trim();
