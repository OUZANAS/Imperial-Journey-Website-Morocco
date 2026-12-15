import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPlans } from "../../shared/planner.mjs";
import guides from "../../shared/data/cities.json" with { type: "json" };
import { parseTrip } from "../src/services/planner.js";

const cities = Object.fromEntries(guides.map(guide => [guide.slug, guide]));

test("Le circuit de six jours depuis Tanger conserve les trois propositions", () => {
  const plans = buildPlans(parseTrip({ start: "tanger", days: 6 }), cities);
  assert.deepEqual(plans.map(plan => plan.distance), [265, 347, 363]);
  assert.deepEqual(plans.map(plan => plan.legs.map(leg => leg.city)), [
    ["tanger", "chefchaouen", "fes", "meknes"],
    ["tanger", "chefchaouen", "meknes", "rabat"],
    ["tanger", "chefchaouen", "rabat", "casablanca"],
  ]);
  assert.deepEqual(plans[0].legs.map(leg => [leg.first, leg.last]), [[1, 2], [3, 4], [5, 5], [6, 6]]);
});

test("Les circuits courts gardent trois idées de visite même si le trajet est identique", () => {
  const single = buildPlans({ start: "fes", days: 3, stay: true }, cities);
  assert.deepEqual(single.map(plan => plan.distance), [0, 0, 0]);
  assert.deepEqual(single.map(plan => plan.legs[0].place), cities.fes.places);
  const manual = buildPlans({ start: "rabat", days: 5, stops: ["fes", "meknes"] }, cities);
  assert.deepEqual(manual.map(plan => plan.distance), [173, 223, 173]);
});

test("Les huit villes peuvent constituer un voyage de trente jours", () => {
  const stops = Object.keys(cities).filter(city => city !== "essaouira");
  const trip = parseTrip({ start: "essaouira", days: 30, stops });
  for (const { legs } of buildPlans(trip, cities)) {
    assert.equal(legs[0].city, trip.start);
    assert.deepEqual(new Set(legs.map(leg => leg.city)), new Set(Object.keys(cities)));
    assert.equal(legs.at(-1).last, 30);
  }
});
