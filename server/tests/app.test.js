import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";
import { City } from "../src/models/City.js";

const clientUrl = "http://localhost:4173";
let server;
let baseUrl;

// Démarre l’API sur un port libre sans MongoDB pour isoler les contrôles effectués avant l’accès aux données.
before(async () => {
  // Le port 0 laisse le système choisir un port libre. server.address() fournit ensuite sa valeur réelle.
  server = createApp({ clientUrl }).listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Attend la fermeture du serveur pour libérer le port à la fin des tests.
after(() => new Promise(resolve => server.close(resolve)));

test("GET /api/health confirme la disponibilité du serveur", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("GET /api/ready renvoie 503 sans connexion à MongoDB", async () => {
  const response = await fetch(`${baseUrl}/api/ready`);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { status: "unavailable" });
});

test("CORS utilise l’origine configurée pour le client", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: clientUrl },
  });
  assert.equal(response.headers.get("access-control-allow-origin"), clientUrl);
});

test("Les routes inconnues renvoient une erreur 404 en JSON", async () => {
  for (const path of ["/api/inconnue", "/inconnue"]) {
    const response = await fetch(baseUrl + path);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "Route not found" });
  }
});

test("Le catalogue renvoie immédiatement 503 quand MongoDB est déconnecté", async () => {
  for (const path of ["cities", "cities/fes", "attractions", "attractions/fes:bab-boujloud"]) {
    const response = await fetch(`${baseUrl}/api/${path}`);
    assert.equal(response.status, 503, path);
    assert.deepEqual(await response.json(), { error: "Database unavailable" });
  }
});

test("Les filtres et identifiants mal formés sont refusés avant toute requête MongoDB", async () => {
  for (const path of [
    "attractions?city=", "attractions?city=fes&city=rabat", "attractions?category=autre",
    "attractions?city=paris", "attractions?category=Culture&category=Culture",
    "attractions?unknown=1", "attractions/sans-ville", "attractions/fes:lieu:autre",
    "attractions/fes:", "attractions/fes%3Aun%20lieu", "cities/%E0%A4",
  ]) {
    const response = await fetch(`${baseUrl}/api/${path}`);
    assert.equal(response.status, 400, path);
    assert.ok((await response.json()).error);
  }
});

test("Les erreurs inattendues du catalogue restent internes", async t => {
  // Le remplacement temporaire de findOne force une exception avant toute connexion à MongoDB.
  t.mock.method(City, "findOne", () => { throw new Error("Détail interne"); });
  t.mock.method(console, "error", () => {});
  const response = await fetch(`${baseUrl}/api/cities/fes`);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Internal server error" });
});

/** Envoie une requête de voyage et conserve le texte brut quand le test fournit volontairement du JSON invalide. */
function sendTrip(method, body, origin = clientUrl) {
  const route = method === "POST" ? "optimize" : "current";
  return fetch(`${baseUrl}/api/journeys/${route}`, {
    method,
    headers: { "Content-Type": "application/json", Origin: origin },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("Le planificateur rejette les entrées impossibles avant de lire le catalogue", async () => {
  const trip = { start: "fes", days: 3 };
  for (const invalid of [
    "{", [], {}, { ...trip, start: "inconnue" }, { ...trip, days: 0 }, { ...trip, days: 31 },
    { ...trip, days: 2.5 }, { ...trip, days: "3" }, { ...trip, stay: "false" },
    { ...trip, stops: "rabat" }, { ...trip, stops: ["rabat", "rabat"] },
    { ...trip, stops: ["fes"] }, { ...trip, stops: ["inconnue"] },
    { ...trip, stay: true, stops: ["rabat"] }, { ...trip, days: 1, stops: ["rabat"] },
  ]) {
    const response = await sendTrip("POST", invalid);
    assert.equal(response.status, 400, JSON.stringify(invalid));
    assert.ok((await response.json()).error);
  }
  // La limite de taille intervient avant la validation des champs. Le corps trop volumineux doit produire 413.
  assert.equal((await sendTrip("POST", { ...trip, padding: "x".repeat(5000) })).status, 413);
  // Une requête valide atteint la lecture du catalogue et révèle alors l’absence de base de données.
  assert.equal((await sendTrip("POST", trip)).status, 503);
});

test("Le serveur contrôle les versions, l’origine et les champs de sauvegarde", async () => {
  const trip = { start: "fes", days: 3, selectedOption: 1 };
  // Les étapes, la distance et l’identité du voyage sont déterminées par le serveur.
  for (const fields of [{ selectedOption: 3 }, { selectedOption: "1" }, { selectedOption: undefined },
    { legs: [] }, { distance: 123 }, { ownerDigest: "a".repeat(64) }]) {
    assert.equal((await sendTrip("PUT", { ...trip, ...fields })).status, 400);
  }
  assert.equal((await sendTrip("PUT", { ...trip, catalogVersion: 2 })).status, 409);
  assert.equal((await sendTrip("PUT", { ...trip, plannerVersion: 2 })).status, 409);
  assert.equal((await sendTrip("PUT", trip, "https://other.example")).status, 403);
  assert.equal((await sendTrip("DELETE", undefined, "https://other.example")).status, 403);
  const unavailable = await sendTrip("PUT", trip);
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get("set-cookie"), null);
});
