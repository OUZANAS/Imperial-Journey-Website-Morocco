import { buildPlans } from "../../../shared/planner.mjs";
import { cityStories, isCity, type City } from "../components/cityStories.ts";

// Les étapes choisies dans stops excluent la ville de départ. stay limite le séjour à cette ville.
export type Trip = { start: City; days: number; stops: City[]; stay?: boolean };
export const dayLabel = (n: number) => n + (n === 1 ? " jour" : " jours");

// Les liens restent partageables. Refuser un état impossible, même si l’URL est modifiée à la main.
export function parseTrip(params: URLSearchParams): Trip | null {
  const start = params.get("depart");
  // Les paramètres de l’URL sont du texte. Un nombre de jours absent donne 0 et sera rejeté.
  const days = Number(params.get("jours"));
  // getAll conserve l’ordre des paramètres répétés, par exemple ?ville=fes&ville=meknes.
  const stops = params.getAll("ville").filter(isCity);
  // Si filter a écarté une ville inconnue, les longueurs diffèrent et le lien entier est refusé.
  // Le Set compte les villes distinctes, départ compris. Chaque visite exige au moins une journée.
  if (!isCity(start) || !Number.isInteger(days) || days < 1 || days > 30 ||
    stops.length !== params.getAll("ville").length || stops.length >= days ||
    new Set([start, ...stops]).size !== stops.length + 1) return null;
  // Une liste vide autorise les suggestions automatiques. surplace=1 demande explicitement une seule ville.
  const stay = params.get("surplace") === "1";
  if (stay && stops.length) return null;
  return { start, days, stops, stay };
}

/** Encode les préférences dans une URL que l’on peut partager ou rouvrir dans le formulaire. */
export function tripQuery({ start, days, stops, stay }: Trip) {
  const params = new URLSearchParams({ depart: start, jours: String(days) });
  if (stay) params.set("surplace", "1");
  // append ajoute une valeur par étape. set remplacerait la ville ajoutée au tour précédent.
  stops.forEach(city => params.append("ville", city));
  return "?" + params.toString();
}

/** Exécute dans le navigateur le même algorithme que le serveur quand les propositions en ligne manquent. */
export function suggestions(trip: Trip, cities = cityStories) {
  return buildPlans<City, readonly [string, string]>(trip, cities);
}

// Le type d’un parcours se déduit d’un élément du tableau renvoyé par suggestions.
export type Plan = ReturnType<typeof suggestions>[number];

/** Associe la proposition choisie à son lien complet, utilisé par « Mon voyage ». */
export function tripChoice(trip: Trip, index: number) {
  const query = tripQuery(trip) + "&option=" + index;
  return { trip, index, query, url: "/circuit" + query };
}

/** Relit un choix en mémoire locale en appliquant les mêmes vérifications qu’à une URL partagée. */
export function parseChoice(query: string) {
  const params = new URLSearchParams(query);
  const trip = parseTrip(params);
  // Les indices 0, 1 et 2 correspondent aux trois cartes. Une option absente donne 0.
  const index = Number(params.get("option"));
  return trip && [0, 1, 2].includes(index) ? tripChoice(trip, index) : null;
}
