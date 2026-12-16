import assert from "node:assert/strict";
import { test } from "node:test";
import { prepareCatalog, planUpserts } from "../scripts/catalog.js";

test("Le catalogue conserve les huit guides, leurs 24 balades et les 26 fiches du répertoire", async () => {
  const [cities, attractions] = await prepareCatalog();
  assert.deepEqual(cities.rows.map(row => row.slug), [
    "marrakech", "chefchaouen", "fes", "essaouira", "tanger", "rabat", "casablanca", "meknes",
  ]);
  // flatMap rassemble les trois balades de chaque guide pour les compter séparément des lieux du répertoire.
  assert.equal(cities.rows.flatMap(city => city.places).length, 24);
  assert.equal(attractions.rows.length, 26);
  assert.equal(cities.rows[2].arabic, "فاس");
  assert.equal(cities.rows[2].places[0].name, "Bab Boujloud");
  assert.equal(attractions.rows[0].name, "Porte Bab Boujloud");
  assert.equal(attractions.rows.at(-1).name, "Corniche Aïn Diab");
  for (const { rows } of [cities, attractions]) {
    rows.forEach((row, index) => assert.equal(row.displayOrder, index + 1));
  }
});

test("Le chargement rejette les clés en double, les références absentes et les fiches invalides", async () => {
  const [{ rows: cities }, { rows: attractions }] = await prepareCatalog();
  const fes = cities[2];
  const place = attractions[0];
  await assert.rejects(prepareCatalog([fes, fes], [place]), /Duplicate City/);
  await assert.rejects(prepareCatalog([fes], [place, place]), /Duplicate Attraction/);
  await assert.rejects(prepareCatalog([cities[0]], [place]), /Missing city/);
  await assert.rejects(prepareCatalog([fes], [{ ...place, lat: 34 }]), /longitude/);
  await assert.rejects(prepareCatalog([{ ...fes, places: [] }], [place]), /places/);
});

test("Une deuxième exécution conserve les identifiants, les dates et les champs supplémentaires", async () => {
  const lists = await prepareCatalog();
  assert.deepEqual(lists.map(list => list.Model.collection.name), ["cities", "attractions"]);
  for (const list of lists) {
    const initial = planUpserts(list, []);
    assert.equal(initial.length, list.rows.length);
    // Simule les documents après le premier import pour vérifier qu’un second passage ne les réécrit pas.
    const stored = initial.map(({ updateOne }, index) => {
      assert.equal(updateOne.upsert, true);
      return { ...updateOne.filter, ...updateOne.update.$set, _id: index, updatedAt: new Date(), visitMinutes: 30 };
    });
    // Inverser l’ordre des documents vérifie que la comparaison repose sur leurs clés et leurs champs.
    assert.deepEqual(planUpserts(list, stored.reverse()), []);
  }
});

test("Une correction de texte réutilise la clé du lieu et une position occupée bloque l’écriture", async () => {
  const [, directory] = await prepareCatalog();
  const first = directory.rows[0];
  const existing = [{ ...first, name: "Ancien titre" }, ...directory.rows.slice(1)];
  const changes = planUpserts(directory, existing);
  assert.equal(changes.length, 1);
  const { filter, update } = changes[0].updateOne;
  assert.deepEqual(filter, { citySlug: "fes", slug: "bab-boujloud" });
  assert.equal(update.$set.name, first.name);
  // Le slug sert à retrouver la fiche. Le changement de titre doit laisser cette clé intacte.
  assert.equal("slug" in update.$set, false);
  assert.throws(() => planUpserts(directory, [{ ...first, slug: "autre-lieu" }]), /displayOrder/);
});
