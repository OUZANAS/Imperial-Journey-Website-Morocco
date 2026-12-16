import { z } from "zod";
import { citySchema, placeSchema } from "../components/cityStories.ts";
import { parseChoice, tripChoice, type Trip, type Plan } from "../lib/trip.ts";
import { request, version } from "./api.ts";

// GET, PUT et DELETE ciblent la même ressource. Le cookie permet au serveur de retrouver le voyage.
const current = "journeys/current";
// Zod vérifie les données reçues à l’exécution, avant de les confier aux composants TypeScript.
const day = z.number().int().min(1).max(30);
const leg = z.object({ city: citySchema, first: day, last: day, place: placeSchema });
const proposal = z.object({
  title: z.string().min(1), distance: z.number().int().nonnegative(), legs: z.array(leg).min(1).max(8),
});
// Le voyage sauvegardé reprend le parcours calculé et ajoute les paramètres nécessaires pour rouvrir le lien.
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

/** Vérifie la cohérence du parcours avec la demande, une fois la forme des données validée par Zod. */
export function checkPlan(trip: Trip, plan: Plan) {
  const { legs } = plan;
  // Si une ville revient deux fois, le Set est plus petit que la liste des étapes.
  const ids = new Set(legs.map(item => item.city));
  // Compte les destinations après le départ. En mode automatique, six jours donnent trois villes supplémentaires.
  const stopCount = trip.stay ? 0 : trip.stops.length || Math.min(7, Math.floor(trip.days / 2));
  // Vérifie le départ, le nombre de villes, la sélection et la distance nulle pour un séjour sur place.
  if (legs[0].city !== trip.start || ids.size !== legs.length || legs.length !== stopCount + 1 ||
      trip.stops.some(id => !ids.has(id)) || (legs.length === 1) !== (plan.distance === 0) ||
      // La première étape commence au jour 1. Chacune des suivantes commence le lendemain de la précédente.
      legs.some(({ first, last }, i) => first !== (i ? legs[i - 1].last + 1 : 1) || last < first) ||
      legs[legs.length - 1].last !== trip.days) throw new Error("Incomplete itinerary");
  return plan;
}

/** Exige l’empreinte HTTP qui permettra de retrouver la version exacte affichée à l’écran. */
function tag(headers: Headers) {
  const value = headers.get("etag");
  if (!value) throw new Error("Missing itinerary tag");
  return value;
}

/** Demande trois propositions au serveur et conserve les versions à renvoyer lors de la sauvegarde. */
export async function optimize(trip: Trip, signal?: AbortSignal) {
  const { data, headers } = await request("journeys/optimize", { method: "POST", body: trip, signal });
  // Une réponse incomplète est rejetée en bloc pour que les trois cartes restent cohérentes.
  const plans = z.array(proposal).length(3).parse(data) as Plan[];
  plans.forEach(plan => checkPlan(trip, plan));
  // Cette empreinte décrit les trois propositions affichées, avant toute sauvegarde.
  const preview = {
    tag: tag(headers),
    catalogVersion: version(headers, "Catalog"),
    plannerVersion: version(headers, "Planner"),
  };
  return { plans, preview };
}

export type Preview = Awaited<ReturnType<typeof optimize>>["preview"];
export type Choice = ReturnType<typeof tripChoice> & { plan: Plan };

/** Transforme la réponse de MongoDB transmise par l’API en choix utilisable par le navigateur. */
function readSnapshot(data: unknown, headers: Headers) {
  // Les paramètres reconstruisent le lien. Le reste de la réponse forme le parcours conservé lors de la sauvegarde.
  const { start, days, stops, stay, selectedOption, ...plan } = snapshot.parse(data);
  const choice = tripChoice({ start, days, stops, stay }, selectedOption);
  // Vérifie que le lien reconstruit pourrait être rouvert par la page Circuit.
  if (!parseChoice(choice.query)) throw new Error("Invalid saved trip");
  return { ...choice, plan: checkPlan(choice.trip, plan as Plan), tag: tag(headers) };
}

export async function loadJourney() {
  const { data, headers } = await request(current);
  // Un nouveau visiteur reçoit null avec un statut 200. Aucune fiche ne doit alors être décodée.
  return data === null ? null : readSnapshot(data, headers);
}

/** Crée ou remplace le voyage sous réserve que les propositions et la révision soient toujours valides. */
export async function putJourney(choice: Choice, preview: Preview, revision: string | null) {
  const { catalogVersion, plannerVersion } = preview;
  const { data, headers } = await request(current, {
    method: "PUT",
    // Le serveur recalcule la distance et les étapes à partir des préférences et de l’indice retenu.
    body: { ...choice.trip, selectedOption: choice.index, catalogVersion, plannerVersion },
    headers: {
      // Le serveur compare cette empreinte à celle des propositions recalculées.
      "X-Preview-ETag": preview.tag,
      // If-Match protège la révision lue. Avec If-None-Match et *, la création exige que le voyage soit encore absent.
      ...(revision ? { "If-Match": revision } : { "If-None-Match": "*" }),
    },
  });
  const saved = readSnapshot(data, headers);
  // Vérifie que le serveur a enregistré le choix demandé avant de remplacer la copie locale.
  if (saved.query !== choice.query) throw new Error("Unexpected saved trip");
  return saved;
}

export async function deleteJourney(revision: string) {
  // Le serveur refuse de supprimer un voyage modifié dans un autre onglet depuis notre lecture.
  const { status } = await request(current, { method: "DELETE", headers: { "If-Match": revision } });
  if (status !== 204) throw new Error("Unexpected deletion response");
}
