import { z } from "zod";
import guides from "../../../shared/data/cities.json" with { type: "json" };
import directory from "../../../shared/data/attractions.json" with { type: "json" };

// Les huit routes correspondent aux pages, jeux et médias disponibles dans le client.
export const citySchema = z.enum([
  "marrakech", "chefchaouen", "fes", "essaouira", "tanger", "rabat", "casablanca", "meknes",
]);
export type City = z.infer<typeof citySchema>;
export const cityIds = citySchema.options;
export function isCity(value: unknown): value is City {
  return citySchema.safeParse(value).success;
}

const text = z.string().min(1);
export const placeSchema = z.object({ name: text, description: text })
  .transform(({ name, description }): [string, string] => [name, description]);

const guide = z.object({
  slug: citySchema, name: text, arabic: text, heading: text, region: text, intro: text,
  lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180),
  color: text, photo: z.string().regex(/^[a-z0-9-]+$/), game: text, film: text,
  video: z.string().regex(/^[\w-]{11}$/), places: z.array(placeSchema).length(3),
});
const attraction = z.object({
  id: text, citySlug: citySchema, name: text, category: text, description: text,
});
export type CityStories = Record<City, Required<z.infer<typeof guide>>>;

// Le répertoire et les guides sont publiés ensemble. Ne jamais afficher un lot partiel.
export function parseCatalog(cities: unknown, entries: unknown, version: number) {
  const rows = z.array(guide).length(cityIds.length).parse(cities);
  const attractions = z.array(attraction).min(directory.length).parse(entries);
  const ids = rows.map(city => city.slug);
  if (new Set(ids).size !== rows.length ||
      new Set(attractions.map(item => item.id)).size !== attractions.length) {
    throw new Error("Duplicate catalog identifiers");
  }
  const cityStories = Object.fromEntries(rows.map(city => [city.slug, city])) as CityStories;
  const links = rows.map(({ slug, name, heading }) => ({
    label: name, to: "/" + slug, detail: heading, accent: slug,
  }));
  return { cityStories, cityIds: ids, cities: links, attractions, version };
}

export const bundledCatalog = parseCatalog(guides, directory.map(item => ({
  ...item, id: item.citySlug + ":" + item.slug,
})), 1);
export const cityStories = bundledCatalog.cityStories;
