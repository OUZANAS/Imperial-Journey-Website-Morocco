/** Calcule la distance à vol d’oiseau en kilomètres entre deux centres-villes avec la formule de Haversine. */
function km(p, q) {
  // Les coordonnées sont en degrés. Les fonctions trigonométriques de JavaScript attendent des radians.
  const rad = Math.PI / 180;
  // h combine l’écart de latitude et l’écart de longitude pondéré par les latitudes des deux villes.
  const h = Math.sin((p.lat - q.lat) * rad / 2) ** 2 +
    Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin((p.lon - q.lon) * rad / 2) ** 2;
  // 12 742 km vaut deux fois le rayon moyen de la Terre. La borne à 1 protège asin des erreurs d’arrondi.
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

// L’indice du thème sert aussi à choisir l’une des trois balades de chaque guide.
const themes = ["Les incontournables", "Au fil des ruelles", "Les belles échappées"];

/** Compare les parcours possibles à départ fixe et construit trois programmes avec une balade par étape. */
export function buildPlans({ start, days, stops = [], stay = false }, cityStories) {
  const cityIds = Object.keys(cityStories);
  // En mode manuel, seules les villes demandées sont candidates. Sinon, on essaie toutes les villes sauf le départ.
  const pool = stops.length ? stops : cityIds.filter(id => id !== start);
  // count exclut le départ. En mode automatique, six jours donnent trois étapes de plus, soit quatre villes.
  // stay impose zéro déplacement et Math.min empêche de demander plus de destinations que le catalogue n’en propose.
  const count = stay ? 0 : stops.length || Math.min(pool.length, Math.floor(days / 2));
  const routes = [];
  // Chaque appel récursif prolonge un trajet. Avec un départ fixe parmi huit villes, on obtient au plus 7! = 5 040 trajets.
  function extend(path, distance) {
    // Le +1 compte la ville de départ. Le trajet se termine à la dernière ville, sans retour au départ.
    if (path.length === count + 1) {
      // Arrondir une seule fois évite de cumuler les erreurs d’arrondi de chaque segment.
      routes.push({ path, distance: Math.round(distance) });
      return;
    }
    for (const id of pool) {
      // Ignore les villes déjà visitées. path.at(-1) donne le point de départ du prochain segment.
      // La copie du tableau permet d’explorer chaque suite possible sans modifier les autres parcours.
      if (!path.includes(id)) extend([...path, id], distance + km(cityStories[path.at(-1)], cityStories[id]));
    }
  }
  extend([start], 0); // Commence avec une seule ville et aucun kilomètre parcouru.
  routes.sort((a, b) => a.distance - b.distance); // Examine les trajets les plus courts en premier.
  // Privilégier des destinations différentes avant de varier l’ordre des mêmes étapes.
  const variants = new Set();
  const choices = routes.filter(({ path }) => {
    // Trier une copie donne la même clé à deux trajets qui visitent les mêmes villes dans un ordre différent.
    const key = [...path].sort().join();
    // Le premier trajet rencontré pour cette clé est déjà le plus court grâce au tri par distance.
    if (variants.has(key)) return false;
    variants.add(key);
    return true;
  }).slice(0, 3);
  // Si les ensembles de villes sont trop peu nombreux, complète avec d’autres ordres de visite disponibles.
  for (const route of routes) {
    if (choices.length >= 3) break;
    if (!choices.includes(route)) choices.push(route);
  }
  return themes.map((title, index) => {
    // Le modulo permet de réutiliser un trajet si moins de trois parcours sont possibles, notamment avec stay.
    const { path, distance } = choices[index % choices.length];
    const n = path.length;
    let nextDay = 1;
    const legs = path.map((city, i) => {
      // Chaque ville reçoit floor(days / n) jours. Le reste days % n donne le nombre de jours à répartir.
      // Pour 6 jours et 4 villes, deux villes reçoivent un jour de plus. L’indice du thème décale ce choix.
      const duration = Math.floor(days / n) + ((i + n - index % n) % n < days % n ? 1 : 0);
      const first = nextDay;
      nextDay += duration;
      // nextDay pointe déjà sur l’étape suivante. Le dernier jour inclus est donc nextDay - 1.
      return { city, first, last: nextDay - 1, place: cityStories[city].places[index] };
    });
    return { title, distance, legs };
  });
}
