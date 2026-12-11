// Charge le fichier .env du processus avant de lire PORT et CLIENT_URL.
import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

// Pour une requête du navigateur, indique l’origine cliente autorisée à lire la réponse.
app.use(cors({ origin: clientUrl }));

// Sonde de disponibilité du processus Express. Elle répond sans interroger de base de données.
app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

// Dernier middleware : une requête qui arrive ici ne correspond à aucune route précédente.
app.use((request, response) => {
  response.status(404).json({ error: "Route not found" });
});

// L’écoute sur la boucle locale permet à Vite de joindre l’API sur la même machine.
app.listen(port, "127.0.0.1", () => {
  console.log(`Imperial Journey API listening on http://127.0.0.1:${port}`);
});
