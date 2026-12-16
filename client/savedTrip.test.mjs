import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { suggestions, tripChoice } from "./src/lib/trip.ts";
import { createTripStore } from "./src/lib/savedTrip.ts";
import { bundledCatalog, parseCatalog } from "./src/components/cityStories.ts";
import { ApiError } from "./src/services/api.ts";

const cities = JSON.parse(readFileSync(new URL("../shared/data/cities.json", import.meta.url), "utf8"));
const trip = { start: "fes", days: 3, stops: [], stay: true };
const plans = suggestions(trip);
const choice = { ...tripChoice(trip, 1), plan: plans[1] };
const preview = { tag: "comparison", catalogVersion: 1, plannerVersion: 1 };
const remote = { ...choice, tag: "r1" };

/** Simule localStorage en mémoire pour isoler les tests du navigateur et des autres voyages. */
function memory() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test("Le catalogue incomplet, dupliqué ou mal formé est écarté", () => {
  const { attractions } = bundledCatalog;
  assert.throws(() => parseCatalog(cities.slice(1), attractions, 1));
  assert.throws(() => parseCatalog([cities[1], ...cities.slice(1)], attractions, 1));
  assert.throws(() => parseCatalog(cities, attractions.slice(1), 1));
  assert.throws(() => parseCatalog([{ ...cities[0], places: [] }, ...cities.slice(1)], attractions, 1));
});

test("Un voyage antérieur reste local jusqu’à la synchronisation explicite", async () => {
  const storage = memory();
  // L’ancien format conserve uniquement le lien et ne contient aucune révision du serveur.
  storage.setItem("rihla.trip", choice.query);
  let writes = 0;
  const store = createTripStore(storage, {
    loadJourney: async () => null,
    putJourney: async () => { writes++; return remote; },
  });
  assert.equal(store.getSnapshot().saved.url, choice.url);
  await store.sync();
  assert.equal(writes, 0);
  await store.save(choice, preview);
  assert.equal(writes, 1);
  assert.equal(storage.getItem("rihla.trip"), choice.query);
  assert.equal(createTripStore(storage).getSnapshot().revision, "r1");
});

test("Une réponse lente ne peut écraser un choix plus récent, même sans stockage", async () => {
  // La promesse est résolue à la demande pour reproduire une réponse réseau qui arrive après un nouveau choix.
  const firstRead = Promise.withResolvers();
  let reads = 0;
  // Ces accès qui lèvent une erreur simulent un navigateur où le stockage est interdit.
  const blocked = { getItem() { throw Error(); }, setItem() { throw Error(); } };
  const store = createTripStore(blocked, {
    loadJourney: () => ++reads === 1 ? firstRead.promise : Promise.resolve(null),
    putJourney: async () => remote,
  });
  const initial = store.sync();
  const saving = store.save(choice, preview);
  assert.equal(store.getSnapshot().saved.query, choice.query);
  firstRead.resolve({ ...remote, tag: "old" });
  await Promise.all([initial, saving]);
  assert.equal(store.getSnapshot().revision, "r1");
});

test("Un retrait demandé pendant la sauvegarde utilise la révision reçue", async () => {
  const writing = Promise.withResolvers();
  let current = null;
  const store = createTripStore(memory(), {
    loadJourney: async () => current,
    putJourney: async () => { await writing.promise; current = remote; return current; },
    deleteJourney: async tag => { assert.equal(tag, remote.tag); current = null; },
  });
  const saving = store.save(choice, preview);
  // Laisse la sauvegarde commencer avant de simuler le deuxième clic, puis libère la réponse du PUT.
  await Promise.resolve();
  const removing = store.remove();
  assert.equal(store.getSnapshot().saved, null);
  writing.resolve();
  await Promise.all([saving, removing]);
  assert.equal(current, null);
  assert.equal(store.getSnapshot().pending, undefined);
});

test("Une suppression différée laisse intacte la nouvelle révision d’un autre onglet", async () => {
  const storage = memory();
  const store = createTripStore(storage, {
    loadJourney: async () => remote,
    deleteJourney: async () => { throw new ApiError(503); },
  });
  await store.sync();
  await store.remove();
  assert.equal(store.getSnapshot().status, "offline");
  // Le nouvel état relit la suppression en attente et découvre que la révision sur le serveur a changé.
  const restored = createTripStore(storage, { loadJourney: async () => ({ ...remote, tag: "r2" }) });
  await restored.sync();
  assert.equal(restored.getSnapshot().status, "conflict");
  assert.equal(restored.getSnapshot().saved, null);
  await restored.loadLatest();
  assert.equal(restored.getSnapshot().revision, "r2");
});

test("Un voyage hors ligne modifié dans le catalogue nécessite une nouvelle validation", async () => {
  const store = createTripStore(memory(), {
    loadJourney: async () => null,
    // Le titre modifié suffit à rendre la nouvelle proposition différente de celle conservée hors ligne.
    optimize: async () => ({ plans: plans.map(plan => ({ ...plan, title: "Modifié" })), preview }),
  });
  await store.save(choice);
  assert.equal(store.getSnapshot().status, "review");
  assert.equal(store.getSnapshot().saved.plan.title, choice.plan.title);
});

test("La reprise après une réponse perdue accepte une sauvegarde déjà effectuée", async () => {
  // Si la lecture retrouve le même parcours, elle suffit à confirmer la sauvegarde sans un deuxième PUT.
  const store = createTripStore(memory(), { loadJourney: async () => remote });
  await store.save(choice, preview);
  assert.equal(store.getSnapshot().revision, remote.tag);
  assert.equal(store.getSnapshot().pending, undefined);
});
