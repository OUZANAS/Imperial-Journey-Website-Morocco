import { test } from "node:test";
import assert from "node:assert/strict";
import { cityIds } from "./src/components/cityStories.ts";
import { parseTrip, suggestions, tripQuery } from "./src/lib/trip.ts";

// Contrat commun aux choix manuels, automatiques et aux séjours dans une seule ville.
function check(trip) {
  const plans = suggestions(trip);
  assert.equal(plans.length, 3);
  // Les trois thèmes doivent proposer des visites différentes même si le séjour se limite à une ville.
  assert.equal(new Set(plans.map(plan => plan.legs[0].place[0])).size, 3);
  for (const { legs, distance } of plans) {
    const ids = legs.map(leg => leg.city);
    assert.equal(ids[0], trip.start);
    assert.equal(new Set(ids).size, legs.length);
    // Comparer les ensembles vérifie que le calcul conserve les destinations tout en autorisant un nouvel ordre.
    if (trip.stops.length) assert.deepEqual(new Set(ids), new Set([trip.start, ...trip.stops]));
    // Le compteur commence au jour 1 et doit finir juste après le dernier jour demandé, sans trou ni chevauchement.
    let day = 1;
    for (const leg of legs) {
      assert.equal(leg.first, day);
      assert.ok(leg.last >= day);
      day = leg.last + 1;
    }
    assert.equal(day, trip.days + 1);
    assert.ok(ids.length === 1 ? distance === 0 : distance > 0);
  }
  return plans;
}

test("Chaque départ fonctionne pour un jour comme pour un mois", () => {
  for (const start of cityIds) {
    // Les cas incluent les durées limites et les séjours assez longs pour visiter les huit villes.
    for (const days of [1, 2, 4, 5, 10, 14, 30]) {
      const plans = check({ start, days, stops: [] });
      if (days === 1) assert.ok(plans.every(plan => plan.legs.length === 1));
      else assert.equal(new Set(plans.map(plan => plan.legs.map(leg => leg.city).join())).size, 3);
    }
  }
});

test("Les villes choisies et le séjour sur place survivent à un partage du lien", () => {
  for (const stops of [[], ["fes"], ["fes", "rabat", "meknes"], cityIds.filter(id => id !== "tanger")]) {
    const trip = { start: "tanger", days: 9, stops, stay: !stops.length };
    // L’aller-retour entre objet et URL doit conserver le départ, la durée, l’ordre des villes et le mode sur place.
    assert.deepEqual(parseTrip(new URLSearchParams(tripQuery(trip))), trip);
    const plans = check(trip);
    if (trip.stay) assert.ok(plans.every(plan => plan.legs.length === 1));
    assert.ok(plans.every(plan => plan.distance >= plans[0].distance));
  }
});

test("Les liens incomplets, contradictoires ou trop courts sont refusés", () => {
  for (const query of ["", "depart=test&jours=1", "depart=fes&jours=1&ville=rabat", "depart=fes&jours=3&ville=fes",
    "depart=fes&jours=5&ville=test", "depart=fes&jours=2&ville=rabat&surplace=1", "depart=fes&jours=31",
    "depart=fes&jours=0", "depart=fes&jours=1.5", "depart=fes&jours=7&ville=rabat&ville=rabat"]) {
    assert.equal(parseTrip(new URLSearchParams(query)), null);
  }
});
