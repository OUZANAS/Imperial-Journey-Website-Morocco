import { isDatabaseReady } from "../config/db.js";

// Cette sonde vérifie uniquement que le processus Express répond.
export function getHealth(_request, response) {
  response.json({ status: "ok" });
}

export async function getReadiness(_request, response) {
  const ready = await isDatabaseReady();
  response.set("Cache-Control", "no-store");
  if (!ready) return response.status(503).json({ status: "unavailable" });

  response.json({ status: "ready" });
}
