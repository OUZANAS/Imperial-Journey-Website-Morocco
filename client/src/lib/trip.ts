import { buildPlans } from "../../../shared/planner.mjs";
import { cityStories, isCity, type City } from "../components/cityStories.ts";

export type Trip = { start: City; days: number; stops: City[]; stay?: boolean };
export const dayLabel = (n: number) => n + (n === 1 ? " jour" : " jours");

// Les liens restent partageables. Refuser un état impossible, même si l’URL est modifiée à la main.
export function parseTrip(params: URLSearchParams): Trip | null {
  const start = params.get("depart");
  const days = Number(params.get("jours"));
  const stops = params.getAll("ville").filter(isCity);
  if (!isCity(start) || !Number.isInteger(days) || days < 1 || days > 30 ||
    stops.length !== params.getAll("ville").length || stops.length >= days ||
    new Set([start, ...stops]).size !== stops.length + 1) return null;
  const stay = params.get("surplace") === "1";
  if (stay && stops.length) return null;
  return { start, days, stops, stay };
}

export function tripQuery({ start, days, stops, stay }: Trip) {
  const params = new URLSearchParams({ depart: start, jours: String(days) });
  if (stay) params.set("surplace", "1");
  stops.forEach(city => params.append("ville", city));
  return "?" + params.toString();
}

export function suggestions(trip: Trip, cities = cityStories) {
  return buildPlans<City, readonly [string, string]>(trip, cities);
}

export type Plan = ReturnType<typeof suggestions>[number];

export function tripChoice(trip: Trip, index: number) {
  const query = tripQuery(trip) + "&option=" + index;
  return { trip, index, query, url: "/circuit" + query };
}

export function parseChoice(query: string) {
  const params = new URLSearchParams(query);
  const trip = parseTrip(params);
  const index = Number(params.get("option"));
  return trip && [0, 1, 2].includes(index) ? tripChoice(trip, index) : null;
}
