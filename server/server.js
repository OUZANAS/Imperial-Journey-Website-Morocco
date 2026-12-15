import { once } from "node:events";
import { clientUrl, mongoUri, port } from "./src/config/env.js";
import { startDatabase } from "./src/config/db.js";
import { createApp } from "./src/app.js";

const app = createApp({ clientUrl });

// L’écoute sur la boucle locale permet à Vite de joindre l’API sur la même machine.
const server = app.listen(port, "127.0.0.1");
await once(server, "listening");
console.log(`Imperial Journey API listening on http://127.0.0.1:${server.address().port}`);

// /api/health reste accessible pendant la connexion à MongoDB.
const stopDatabase = startDatabase(mongoUri);

function shutdown() {
  server.close(async () => {
    try {
      await stopDatabase();
    } catch {
      console.error("Could not close the MongoDB connection cleanly.");
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
