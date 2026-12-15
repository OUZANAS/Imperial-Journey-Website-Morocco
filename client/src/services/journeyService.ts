import { z } from "zod";
import { citySchema, placeSchema } from "../components/cityStories.ts";
import { parseChoice, tripChoice, type Trip, type Plan } from "../lib/trip.ts";
import { request, version } from "./api.ts";

const current = "journeys/current";
const day = z.number().int().min(1).max(30);
const leg = z.object({ city: citySchema, first: day, last: day, place: placeSchema });
const proposal = z.object({
  title: z.string().min(1), distance: z.number().int().nonnegative(), legs: z.array(leg).min(1).max(8),
});
const snapshot = proposal.extend({
  start: citySchema, days: day, stops: z.array(citySchema), stay: z.boolean(),
  selectedOption: z.number().int().min(0).max(2),
});

// Le cache du navigateur utilise les mêmes paires [nom, texte] que le rendu React.
export const cachedPlan = proposal.extend({
  legs: z.array(leg.extend({
    place: z.tuple([z.string(), z.string()]).transform(([name, detail]) => [name, detail] as const),
  })).min(1).max(8),
});

export function checkPlan(trip: Trip, plan: Plan) {
  const { legs } = plan;
  const ids = new Set(legs.map(item => item.city));
  const stopCount = trip.stay ? 0 : trip.stops.length || Math.min(7, Math.floor(trip.days / 2));
  if (legs[0].city !== trip.start || ids.size !== legs.length || legs.length !== stopCount + 1 ||
      trip.stops.some(id => !ids.has(id)) || (legs.length === 1) !== (plan.distance === 0) ||
      legs.some(({ first, last }, i) => first !== (i ? legs[i - 1].last + 1 : 1) || last < first) ||
      legs[legs.length - 1].last !== trip.days) throw new Error("Incomplete itinerary");
  return plan;
}

function tag(headers: Headers) {
  const value = headers.get("etag");
  if (!value) throw new Error("Missing itinerary tag");
  return value;
}

export async function optimize(trip: Trip, signal?: AbortSignal) {
  const { data, headers } = await request("journeys/optimize", { method: "POST", body: trip, signal });
  const plans = z.array(proposal).length(3).parse(data) as Plan[];
  plans.forEach(plan => checkPlan(trip, plan));
  const preview = {
    tag: tag(headers),
    catalogVersion: version(headers, "Catalog"),
    plannerVersion: version(headers, "Planner"),
  };
  return { plans, preview };
}

export type Preview = Awaited<ReturnType<typeof optimize>>["preview"];
export type Choice = ReturnType<typeof tripChoice> & { plan: Plan };

function readSnapshot(data: unknown, headers: Headers) {
  const { start, days, stops, stay, selectedOption, ...plan } = snapshot.parse(data);
  const choice = tripChoice({ start, days, stops, stay }, selectedOption);
  if (!parseChoice(choice.query)) throw new Error("Invalid saved trip");
  return { ...choice, plan: checkPlan(choice.trip, plan as Plan), tag: tag(headers) };
}

export async function loadJourney() {
  const { data, headers } = await request(current);
  return data === null ? null : readSnapshot(data, headers);
}

export async function putJourney(choice: Choice, preview: Preview, revision: string | null) {
  const { catalogVersion, plannerVersion } = preview;
  const { data, headers } = await request(current, {
    method: "PUT",
    body: { ...choice.trip, selectedOption: choice.index, catalogVersion, plannerVersion },
    headers: {
      "X-Preview-ETag": preview.tag,
      ...(revision ? { "If-Match": revision } : { "If-None-Match": "*" }),
    },
  });
  const saved = readSnapshot(data, headers);
  if (saved.query !== choice.query) throw new Error("Unexpected saved trip");
  return saved;
}

export async function deleteJourney(revision: string) {
  const { status } = await request(current, { method: "DELETE", headers: { "If-Match": revision } });
  if (status !== 204) throw new Error("Unexpected deletion response");
}
