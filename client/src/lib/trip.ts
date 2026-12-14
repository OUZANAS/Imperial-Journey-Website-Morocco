import { cityIds, cityStories, isCity, type City } from "../components/cityStories.ts";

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

// Distance orthodromique (haversine) entre centres-villes, sans estimation des temps de transport.
function km(a: City, b: City) {
  const rad = Math.PI / 180;
  const p = cityStories[a], q = cityStories[b];
  const h = Math.sin((p.lat - q.lat) * rad / 2) ** 2 +
    Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin((p.lon - q.lon) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const themes = ["Les incontournables", "Au fil des ruelles", "Les belles échappées"];

// Avec huit villes, au plus 7! parcours ouverts. On garde le départ et toutes les villes demandées.
// Sans sélection, le rythme moyen est de deux jours par ville. Une escapade est possible dès le 2e jour.
export function suggestions({ start, days, stops, stay }: Trip) {
  const pool = stops.length ? stops : cityIds.filter(id => id !== start);
  const count = stay ? 0 : stops.length || Math.min(pool.length, Math.floor(days / 2));
  const routes: { path: City[]; distance: number }[] = [];
  function extend(path: City[], distance: number) {
    if (path.length === count + 1) {
      routes.push({ path, distance: Math.round(distance) });
      return;
    }
    for (const id of pool) {
      if (!path.includes(id)) extend([...path, id], distance + km(path[path.length - 1], id));
    }
  }
  extend([start], 0);
  routes.sort((a, b) => a.distance - b.distance);
  // Privilégier des destinations différentes avant de varier l’ordre des mêmes étapes.
  const variants = new Set<string>();
  const choices = routes.filter(({ path }) => {
    const key = [...path].sort().join();
    if (variants.has(key)) return false;
    variants.add(key);
    return true;
  }).slice(0, 3);
  for (const route of routes) {
    if (choices.length >= 3) break;
    if (!choices.includes(route)) choices.push(route);
  }
  return themes.map((title, index) => {
    const { path, distance } = choices[index % choices.length];
    const n = path.length;
    let nextDay = 1;
    // Décaler les jours supplémentaires et le lieu conseillé pour différencier aussi les séjours courts.
    const legs = path.map((city, i) => {
      const duration = Math.floor(days / n) + ((i + n - index % n) % n < days % n ? 1 : 0);
      const first = nextDay;
      nextDay += duration;
      return { city, first, last: nextDay - 1, place: cityStories[city].places[index] };
    });
    return { title, distance, legs };
  });
}

// Garder le voyage choisi entre les pages, même en navigation privée si le stockage est bloqué.
const key = "rihla.trip";
let fallback: string | undefined;
export function saveTrip(url: string) {
  fallback = url;
  try {
    if (url) localStorage.setItem(key, url);
    else localStorage.removeItem(key);
  } catch { /* La mémoire de l’onglet suffit. */ }
}

export function savedTrip() {
  let query = fallback;
  try { query ??= localStorage.getItem(key) ?? ""; } catch { /* Stockage indisponible. */ }
  const params = new URLSearchParams(query);
  const trip = parseTrip(params);
  const index = Number(params.get("option"));
  if (!trip || ![0, 1, 2].includes(index)) return null;
  return { trip, index, url: "/circuit" + tripQuery(trip) + "&option=" + index };
}
