import assert from "node:assert/strict";
import { test } from "node:test";
import { City } from "../src/models/City.js";
import { Attraction } from "../src/models/Attraction.js";
import { Journey } from "../src/models/Journey.js";

const places = [
  { name: "Bab Boujloud", description: "La porte bleue" },
  { name: "Place Seffarine", description: "Les ateliers" },
  { name: "Tannerie Chouara", description: "Les cuves de teinture" },
];
const city = {
  slug: "fes", name: "Fès", arabic: "فاس", displayOrder: 3,
  heading: "La cité des artisans", region: "Vallée du Sebou", intro: "Découvrez Fès.",
  lat: 34.04, lon: -5, color: "#256049", photo: "fes", game: "Zellige",
  film: "Dans le dédale de Fès el-Bali", video: "BoJiQzewzCg", places,
};
const attraction = {
  slug: "bab-boujloud", citySlug: "fes", displayOrder: 1,
  name: "Porte Bab Boujloud", category: "Monument", description: "La porte de la médina.",
};
const legs = [
  { city: "rabat", first: 1, last: 2, place: { name: "Kasbah des Oudayas", description: "Le portail" } },
  { city: "meknes", first: 3, last: 4, place: { name: "Bab Mansour", description: "Les zelliges" } },
  { city: "fes", first: 5, last: 5, place: places[0] },
];
const trip = {
  ownerDigest: "a".repeat(64), start: "rabat", days: 5, stops: ["fes", "meknes"],
  selectedOption: 0, title: "Les incontournables", distance: 173, legs,
};

/** Valide le document en mémoire et vérifie que Mongoose signale précisément le champ attendu. */
async function rejectsField(document, field) {
  // Une erreur portant sur un autre champ doit faire échouer ce test.
  await assert.rejects(document.validate(), error =>
    error.name === "ValidationError" && Object.hasOwn(error.errors, field));
}

test("City conserve les trois balades dans leur ordre et contrôle les données du guide", async () => {
  const guide = new City(city);
  await guide.validate();
  assert.deepEqual(guide.toObject().places, places);
  for (const [field, value] of Object.entries({
    lat: 91, lon: -181, slug: "inconnue", displayOrder: 1.2, name: " ",
    places: places.slice(1), color: "red", photo: "../fes", video: "invalide",
  })) {
    await rejectsField(new City({ ...city, [field]: value }), field);
  }
});

test("Attraction exige une ville connue et laisse les estimations inconnues absentes", async () => {
  const entry = new Attraction(attraction);
  await entry.validate();
  assert.equal(entry.estimatedCostMAD, undefined);
  assert.equal(entry.visitMinutes, undefined);
  await new Attraction({ ...attraction, estimatedCostMAD: 0, lat: 34, lon: -5 }).validate();
  await rejectsField(new Attraction({ ...attraction, lat: 34 }), "lon");
  await rejectsField(new Attraction({ ...attraction, lon: -5 }), "lat");
  for (const [field, value] of Object.entries({
    citySlug: "inconnue", slug: " ", category: "autre", lat: -91, visitMinutes: 0, estimatedCostMAD: -1,
  })) {
    await rejectsField(new Attraction({ ...attraction, [field]: value }), field);
  }
});

test("Attraction retrouve le guide par son identifiant de ville", async t => {
  const guide = new City(city);
  const entry = new Attraction(attraction);
  // Simule la recherche du guide pour vérifier le filtre construit par populate("city") sans connexion à MongoDB.
  const lookup = t.mock.method(City.collection, "find", filter => {
    // $in contient les slugs que le champ virtuel city demande au modèle City.
    assert.deepEqual(filter.slug.$in, ["fes"]);
    // Mongoose appelle toArray() sur le curseur MongoDB pour obtenir les guides trouvés.
    return { toArray: async () => [guide.toObject()] };
  });
  await entry.populate("city");
  assert.equal(lookup.mock.callCount(), 1);
  assert.equal(entry.city.name, "Fès");
});

test("Journey conserve les choix et le circuit calculé sans exposer le propriétaire en JSON", async () => {
  const journey = new Journey(trip);
  await journey.validate();
  // Exécute la même transformation que lors de l’envoi du document par response.json().
  const saved = journey.toJSON();
  assert.deepEqual(saved.stops, trip.stops);
  assert.deepEqual(saved.legs, legs);
  assert.equal("ownerDigest" in saved, false);
  assert.equal(Journey.schema.path("ownerDigest").options.select, false);
  await new Journey({ ...trip, stops: [] }).validate();
  await new Journey({
    ...trip, start: "fes", stops: [], stay: true, days: 30, distance: 0, selectedOption: 2,
    legs: [{ city: "fes", first: 1, last: 30, place: places[2] }],
  }).validate();
});

test("Journey refuse les choix incompatibles avec le planificateur", async () => {
  for (const [field, value] of Object.entries({
    ownerDigest: "invalide", days: 31, selectedOption: 3, stops: ["fes", "fes"], distance: 0,
  })) {
    await rejectsField(new Journey({ ...trip, [field]: value }), field);
  }
  await rejectsField(new Journey({ ...trip, stops: ["rabat"] }), "stops");
  await rejectsField(new Journey({ ...trip, stay: true }), "stops");
  await rejectsField(new Journey({ ...trip, days: 2 }), "stops");
});

test("Journey refuse les étapes manquantes, répétées ou discontinues", async () => {
  // Modifier une seule borne suffit à créer un jour manquant, un chevauchement ou une fin de voyage incorrecte.
  for (const invalid of [
    [], [legs[1], legs[0], legs[2]], [legs[0], legs[0], legs[2]],
    [legs[0], { ...legs[1], city: "tanger" }, legs[2]],
    [legs[0], { ...legs[1], first: 4 }, legs[2]],
    [legs[0], { ...legs[1], last: 5 }, legs[2]],
    [legs[0], legs[1], { ...legs[2], last: 6 }],
  ]) {
    await rejectsField(new Journey({ ...trip, legs: invalid }), "legs");
  }
});

test("Les clés du catalogue, les positions et le propriétaire sont uniques", () => {
  /** Extrait les champs des index uniques déclarés sur le modèle, y compris les clés composées. */
  function uniqueKeys(Model) {
    return Model.schema.indexes().filter(([, options]) => options.unique).map(([fields]) => fields);
  }
  assert.deepEqual(uniqueKeys(City), [{ slug: 1 }, { displayOrder: 1 }]);
  assert.deepEqual(uniqueKeys(Attraction), [{ displayOrder: 1 }, { citySlug: 1, slug: 1 }]);
  assert.deepEqual(uniqueKeys(Journey), [{ ownerDigest: 1 }]);
});
