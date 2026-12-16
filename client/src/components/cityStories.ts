import { z } from "zod";
import guides from "../../../shared/data/cities.json" with { type: "json" };
import directory from "../../../shared/data/attractions.json" with { type: "json" };

// Les huit routes correspondent aux pages, jeux et médias disponibles dans le client.
export const citySchema = z.enum([
  "marrakech", "chefchaouen", "fes", "essaouira", "tanger", "rabat", "casablanca", "meknes",
]);
// Le type City et les choix proposés dans le formulaire proviennent de la même liste validée par Zod.
export type City = z.infer<typeof citySchema>;
export const cityIds = citySchema.options;
export function isCity(value: unknown): value is City {
  // safeParse teste une valeur externe sans lever d’exception. En cas de succès, TypeScript reconnaît une City.
  return citySchema.safeParse(value).success;
}

const text = z.string().min(1);
// Le serveur envoie un objet. La transformation produit la paire [nom, description] utilisée par les cartes.
export const placeSchema = z.object({ name: text, description: text })
  .transform(({ name, description }): [string, string] => [name, description]);

const guide = z.object({
  slug: citySchema, name: text, arabic: text, heading: text, region: text, intro: text,
  lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180),
  color: text, photo: z.string().regex(/^[a-z0-9-]+$/), game: text, film: text,
  // Chaque thème du planificateur utilise une balade différente parmi les trois du guide.
  video: z.string().regex(/^[\w-]{11}$/), places: z.array(placeSchema).length(3),
});
const attraction = z.object({
  id: text, citySlug: citySchema, name: text, category: text, description: text,
});
// Record associe chaque slug de ville à un guide dont les champs sont requis.
export type CityStories = Record<City, Required<z.infer<typeof guide>>>;

// Le répertoire et les guides sont publiés ensemble. Ne jamais afficher un lot partiel.
export function parseCatalog(cities: unknown, entries: unknown, version: number) {
  // Le catalogue doit contenir exactement un guide par ville et au moins autant de lieux que la copie intégrée.
  const rows = z.array(guide).length(cityIds.length).parse(cities);
  const attractions = z.array(attraction).min(directory.length).parse(entries);
  const ids = rows.map(city => city.slug);
  // Les Set éliminent les doublons. Une différence de taille signale un identifiant réutilisé.
  if (new Set(ids).size !== rows.length ||
      new Set(attractions.map(item => item.id)).size !== attractions.length) {
    throw new Error("Duplicate catalog identifiers");
  }
  // L’index permet d’obtenir directement un guide avec cityStories[slug] sans parcourir toute la liste.
  const cityStories = Object.fromEntries(rows.map(city => [city.slug, city])) as CityStories;
  // Les menus utilisent les noms et les liens des guides dans l’ordre envoyé par l’API.
  const links = rows.map(({ slug, name, heading }) => ({
    label: name, to: "/" + slug, detail: heading, accent: slug,
  }));
  return { cityStories, cityIds: ids, cities: links, attractions, version };
}

// Le catalogue intégré suit les mêmes contrôles et le même format d’identifiant ville:lieu que la version en ligne.
export const bundledCatalog = parseCatalog(guides, directory.map(item => ({
  ...item, id: item.citySlug + ":" + item.slug,
})), 1);
export const cityStories = bundledCatalog.cityStories;
