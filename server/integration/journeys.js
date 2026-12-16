import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import guides from "../../shared/data/cities.json" with { type: "json" };
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { City } from "../src/models/City.js";
import { Journey } from "../src/models/Journey.js";

// Base temporaire indépendante de MONGODB_URI et des voyages locaux.
const database = "rihla_test_" + randomUUID();
const uri = "mongodb://127.0.0.1:27017/" + database;
const clientUrl = "http://localhost:5173";
let server;
let base;

/** Démarre ou redémarre l’API sur un port libre en la reconnectant à la même base temporaire. */
async function start() {
  await connectDatabase(uri);
  server = createApp({ clientUrl }).listen(0, "127.0.0.1");
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}/api/journeys`;
}

/** Attend la fermeture du serveur HTTP en conservant la base pour le test de redémarrage. */
async function closeServer() {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
}

// Prépare les index et charge les guides nécessaires au calcul des voyages.
before(async () => {
  await start();
  await Promise.all([City.init(), Journey.init()]);
  await City.insertMany(guides.map((city, i) => ({ ...city, displayOrder: i + 1 })));
});

// Vérifie le nom de la base active avant de supprimer la base temporaire créée pour ces tests.
after(async () => {
  try {
    await closeServer();
    const db = mongoose.connection.db;
    // La suppression ne concerne que la base dont le nom a été généré au début de cette exécution.
    if (db && db.databaseName === database) await db.dropDatabase();
  } finally {
    await mongoose.disconnect();
  }
});

/** Simule un profil de navigateur qui conserve son propre cookie entre les requêtes. */
function visitor() {
  let cookie;
  // Envoie le cookie courant puis mémorise celui que le serveur renvoie après une écriture.
  return async function request(method, body, headers = {}) {
    const path = method === "POST" ? "/optimize" : "/current";
    const response = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", Origin: clientUrl, ...(cookie && { Cookie: cookie }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    const issued = response.headers.get("set-cookie");
    if (issued) {
      assert.match(issued, /HttpOnly/i);
      assert.match(issued, /SameSite=Lax/i);
      // Pour la requête suivante, le navigateur renvoie seulement la paire nom=valeur du cookie.
      cookie = issued.split(";")[0];
    }
    return {
      status: response.status,
      headers: response.headers,
      data: response.status === 204 ? null : await response.json(), // Une réponse 204 a un corps vide.
    };
  };
}

const trip = { start: "tanger", days: 6, stops: [], stay: false };

test("Calculer un voyage ne sauvegarde rien, puis le choix survit à un redémarrage", async () => {
  const first = visitor();
  const second = visitor();
  const plans = await first("POST", trip);
  assert.equal(plans.status, 200);
  assert.deepEqual(plans.data.map(plan => plan.distance), [265, 347, 363]);
  assert.equal(plans.headers.has("set-cookie"), false);
  assert.equal(await Journey.countDocuments(), 0);
  const selected = {
    ...trip, selectedOption: 1,
    catalogVersion: Number(plans.headers.get("x-catalog-version")),
    plannerVersion: Number(plans.headers.get("x-planner-version")),
  };
  const saved = await first("PUT", selected);
  assert.equal(saved.status, 201);
  // Le choix d’indice 1 doit restituer précisément la deuxième proposition affichée.
  assert.deepEqual(saved.data.legs, plans.data[1].legs);
  assert.equal(saved.data.distance, 347);
  assert.equal(saved.data.revision, 0);
  assert.ok(!("_id" in saved.data) && !("ownerDigest" in saved.data));
  assert.equal((await second("GET")).data, null);
  assert.equal(await Journey.countDocuments(), 1);
  // Répéter le même PUT doit conserver la révision et les dates de la première sauvegarde.
  const retry = await first("PUT", selected);
  assert.equal(retry.status, 200);
  assert.deepEqual(retry.data, saved.data);

  // Redémarre l’API sans perdre le cookie pour vérifier que MongoDB conserve le voyage entre deux connexions.
  await closeServer();
  await mongoose.disconnect();
  await start();
  const restored = await first("GET");
  assert.deepEqual(restored.data, saved.data);
  const oldTag = restored.headers.get("etag");
  assert.ok(oldTag);
  const replacement = { start: "fes", days: 3, stay: true, selectedOption: 2 };
  const updated = await first("PUT", replacement, { "If-Match": oldTag });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.revision, 1);
  assert.equal(updated.data.distance, 0);
  assert.equal(updated.data.legs[0].place.name, "Tannerie Chouara");
  assert.equal(await Journey.countDocuments(), 1);
  // Après le remplacement, l’ancienne révision ne doit plus permettre de modifier ou de supprimer le voyage.
  assert.equal((await first("PUT", selected, { "If-Match": oldTag })).status, 412);
  assert.equal((await first("DELETE", undefined, { "If-Match": oldTag })).status, 412);
  assert.deepEqual((await first("GET")).data, updated.data);

  const otherTrip = await second("PUT", selected);
  assert.equal(otherTrip.status, 201);
  assert.equal(await Journey.countDocuments(), 2);
  assert.equal((await first("DELETE")).status, 204);
  assert.equal((await first("DELETE")).status, 204);
  assert.equal((await first("GET")).data, null);
  assert.deepEqual((await second("GET")).data, otherTrip.data);
  assert.equal((await second("DELETE")).status, 204);
  assert.equal(await Journey.countDocuments(), 0);
});

test("Une modification du catalogue ne remplace pas le voyage affiché sans nouvelle comparaison", async () => {
  const request = visitor();
  const preview = await request("POST", trip);
  const selection = {
    ...trip, selectedOption: 0,
    catalogVersion: Number(preview.headers.get("x-catalog-version")),
    plannerVersion: Number(preview.headers.get("x-planner-version")),
  };
  const previewTag = preview.headers.get("etag");
  assert.ok(previewTag);
  assert.equal((await request("POST", trip)).headers.get("etag"), previewTag);
  const saved = await request("PUT", selection, { "If-None-Match": "*", "X-Preview-ETag": previewTag });
  assert.equal(saved.status, 201);
  const revision = saved.headers.get("etag");
  const place = preview.data[0].legs[0].place;

  // Simuler une correction éditoriale entre l'affichage et le clic sur « Garder ce voyage ».
  const changeName = name => City.updateOne({ slug: trip.start }, { $set: { "places.0.name": name } });
  try {
    await changeName("Nouvelle visite à Tanger");
    const other = visitor();
    const firstSave = await other("PUT", selection, { "X-Preview-ETag": previewTag });
    assert.equal(firstSave.status, 409);
    assert.equal(firstSave.headers.has("set-cookie"), false);
    assert.equal(await Journey.countDocuments(), 1);

    const rejected = await request("PUT", selection, { "If-Match": revision, "X-Preview-ETag": previewTag });
    assert.equal(rejected.status, 409);
    assert.equal(rejected.headers.has("set-cookie"), false);
    const restored = await request("GET");
    assert.deepEqual(restored.data, saved.data);
    assert.equal(restored.headers.get("etag"), revision);

    // Une nouvelle comparaison fournit l’empreinte du parcours corrigé et autorise la sauvegarde.
    const fresh = await request("POST", trip);
    assert.notEqual(fresh.headers.get("etag"), previewTag);
    const updated = await request("PUT", selection, {
      "If-Match": revision, "X-Preview-ETag": fresh.headers.get("etag"),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.legs[0].place.name, "Nouvelle visite à Tanger");
    assert.equal(updated.data.revision, 1);
  } finally {
    await changeName(place.name);
    await request("DELETE");
  }
});

test("Deux onglets ne peuvent pas remplacer la même révision en parallèle", async () => {
  const request = visitor();
  const selection = { start: "rabat", days: 5, stops: ["fes", "meknes"], selectedOption: 0 };
  const saved = await request("PUT", selection, { "If-None-Match": "*" });
  assert.equal(saved.status, 201);
  assert.deepEqual(saved.data.stops, selection.stops);
  const duplicate = await request("PUT", { ...selection, selectedOption: 1 }, { "If-None-Match": "*" });
  assert.equal(duplicate.status, 412);

  const headers = { "If-Match": saved.headers.get("etag") };
  // Lance deux sauvegardes sur la même révision, comme si deux onglets validaient des choix différents.
  const attempts = await Promise.all([1, 2].map(selectedOption =>
    request("PUT", { ...selection, selectedOption }, headers)));
  const winner = attempts.find(result => result.status === 200);
  // Le conflit peut être détecté à la lecture par le contrôleur (412) ou à l’écriture par Mongoose (409).
  const conflict = attempts.find(result => result.status === 409 || result.status === 412);
  assert.ok(winner && conflict);
  assert.equal(conflict.headers.has("set-cookie"), false);
  assert.equal(winner.data.revision, 1);
  assert.deepEqual((await request("GET")).data, winner.data);
  assert.equal((await request("DELETE", undefined, { "If-Match": winner.headers.get("etag") })).status, 204);
});

test("Une panne conserve le cookie et permet de réessayer la suppression après reconnexion", async () => {
  const request = visitor();
  const saved = await request("PUT", { ...trip, selectedOption: 0 });
  assert.equal(saved.status, 201);
  const headers = { "If-Match": saved.headers.get("etag") };

  // Seule la connexion de l'application de test est interrompue.
  await mongoose.disconnect();
  try {
    for (const method of ["GET", "PUT", "DELETE"]) {
      const body = method === "PUT" ? { ...trip, selectedOption: 2 } : undefined;
      const result = await request(method, body, method === "GET" ? {} : headers);
      assert.equal(result.status, 503);
      assert.equal(result.headers.has("set-cookie"), false);
    }
  } finally {
    await connectDatabase(uri, { initialize: false });
  }
  assert.deepEqual((await request("GET")).data, saved.data);
  assert.equal((await request("DELETE", undefined, headers)).status, 204);
  assert.equal((await request("GET")).data, null);
  assert.equal(await Journey.countDocuments(), 0);
});

test("Les voyages expirés deviennent invisibles avant le nettoyage par MongoDB", async () => {
  const request = visitor();
  const result = await request("PUT", { ...trip, selectedOption: 0 });
  assert.equal(result.status, 201);
  const indexes = await Journey.collection.indexes();
  assert.ok(indexes.some(index => index.key.expiresAt && index.expireAfterSeconds === 0));
  // Une date passée permet de vérifier le filtre expiresAt sans attendre la suppression périodique de MongoDB.
  await Journey.updateOne({ start: trip.start }, { $set: { expiresAt: new Date(0) } });
  assert.equal((await request("GET")).data, null);
});
