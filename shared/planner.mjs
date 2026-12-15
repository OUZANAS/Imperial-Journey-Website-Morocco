// Distance orthodromique (haversine) entre centres-villes, sans estimation des temps de transport.
function km(p, q) {
  const rad = Math.PI / 180;
  const h = Math.sin((p.lat - q.lat) * rad / 2) ** 2 +
    Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin((p.lon - q.lon) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

const themes = ["Les incontournables", "Au fil des ruelles", "Les belles échappées"];

// Avec huit villes, au plus 7! parcours ouverts. On garde le départ et toutes les villes demandées.
// Sans sélection, le rythme moyen est de deux jours par ville. Une escapade est possible dès le 2e jour.
export function buildPlans({ start, days, stops = [], stay = false }, cityStories) {
  const cityIds = Object.keys(cityStories);
  const pool = stops.length ? stops : cityIds.filter(id => id !== start);
  const count = stay ? 0 : stops.length || Math.min(pool.length, Math.floor(days / 2));
  const routes = [];
  function extend(path, distance) {
    if (path.length === count + 1) {
      routes.push({ path, distance: Math.round(distance) });
      return;
    }
    for (const id of pool) {
      if (!path.includes(id)) extend([...path, id], distance + km(cityStories[path.at(-1)], cityStories[id]));
    }
  }
  extend([start], 0);
  routes.sort((a, b) => a.distance - b.distance);
  // Privilégier des destinations différentes avant de varier l’ordre des mêmes étapes.
  const variants = new Set();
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
