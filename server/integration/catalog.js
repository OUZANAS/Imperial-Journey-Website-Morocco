import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { clientUrl, mongoUri } from "../src/config/env.js";
import cities from "../../shared/data/cities.json" with { type: "json" };
import attractions from "../../shared/data/attractions.json" with { type: "json" };

// Test en lecture seule sur le catalogue chargé par npm run seed.
let server;
let baseUrl;
// Relie l’API au catalogue existant sans créer de collections ni d’index.
before(async () => {
  if (!mongoUri) throw new Error("Set MONGODB_URI in server/.env before running test:catalog.");
  await connectDatabase(mongoUri, { initialize: false });
  server = createApp({ clientUrl }).listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

// Ferme le serveur HTTP avant de libérer la connexion au catalogue.
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
});

/** Interroge le catalogue et vérifie le statut et les en-têtes communs avant de renvoyer le contenu JSON. */
async function get(path, status = 200) {
  const response = await fetch(baseUrl + path, { headers: { Origin: clientUrl } });
  assert.equal(response.status, status, path);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  // Même les réponses d’erreur doivent être lisibles depuis l’origine du frontend.
  assert.equal(response.headers.get("access-control-allow-origin"), clientUrl);
  if (status === 200) assert.equal(response.headers.get("x-catalog-version"), "1");
  return response.json();
}

test("Les huit guides et leurs détails reproduisent les 24 balades dans le bon ordre", async () => {
  const guides = await get("/cities");
  assert.deepEqual(guides, cities.map((city, i) => ({ ...city, displayOrder: i + 1 })));
  for (const city of guides) {
    assert.deepEqual(await get("/cities/" + city.slug), city);
  }
});

test("Les 26 lieux du répertoire ont un identifiant public et une fiche identique", async () => {
  const directory = await get("/attractions");
  assert.deepEqual(directory, attractions.map((place, i) => ({
    ...place, id: `${place.citySlug}:${place.slug}`, displayOrder: i + 1,
  })));
  for (const place of directory) {
    // encodeURIComponent conserve l’identifiant composé dans un seul segment de l’URL.
    assert.deepEqual(await get("/attractions/" + encodeURIComponent(place.id)), place);
  }
});

test("Les filtres par ville et catégorie se combinent et gardent l’ordre du répertoire", async () => {
  const directory = await get("/attractions");
  const fes = directory.filter(place => place.citySlug === "fes");
  assert.deepEqual(await get("/attractions?city=fes"), fes);
  assert.deepEqual(await get("/attractions?category=balade"), directory.filter(p => p.category === "Balade"));
  // F%C3%A8s représente « Fès » dans l’URL. Le contrôleur doit le faire correspondre au slug « fes ».
  assert.deepEqual(await get("/attractions?city=F%C3%A8s&category=Monument"), fes.filter(p => p.category === "Monument"));
  assert.deepEqual(await get("/attractions?city=tanger&category=Culture"), []);
});

test("Les fiches absentes renvoient 404 et les identifiants mal formés 400", async () => {
  assert.deepEqual(await get("/cities/inconnue", 404), { error: "City not found" });
  assert.deepEqual(await get("/attractions/fes:inconnu", 404), { error: "Attraction not found" });
  assert.deepEqual(await get("/attractions/incorrect", 400), { error: "Invalid attraction ID" });
});

test("Les propositions utilisent les villes et les balades du catalogue en ligne", async () => {
  const response = await fetch(baseUrl + "/journeys/optimize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ start: "tanger", days: 6, stops: [], stay: false }),
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.has("set-cookie"), false);
  const plans = await response.json();
  assert.deepEqual(plans.map(plan => plan.distance), [265, 347, 363]);
  for (const [index, plan] of plans.entries()) {
    // L’indice de la proposition détermine la balade du guide à intégrer dans chacune des étapes.
    for (const leg of plan.legs) {
      assert.deepEqual(leg.place, cities.find(city => city.slug === leg.city).places[index]);
    }
  }
});
