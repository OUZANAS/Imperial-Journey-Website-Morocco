import { useQuery } from "@tanstack/react-query";
import { bundledCatalog, parseCatalog } from "../components/cityStories";
import { request, version } from "../services/api";

/** Fournit le catalogue complet aux pages et aux menus, même pendant le chargement de l’API. */
export function useCatalog() {
  const query = useQuery({
    // La clé commune permet aux composants de partager la même requête et son résultat en cache.
    queryKey: ["catalog"],
    queryFn: async ({ signal }) => {
      // Les deux GET partent en parallèle et reçoivent le même signal d’annulation.
      const [cities, attractions] = await Promise.all([
        request("cities", { signal }),
        request("attractions", { signal }),
      ]);
      const release = version(cities.headers, "Catalog");
      // Deux versions différentes pourraient associer les lieux à des guides qui ont changé entre les requêtes.
      if (release !== version(attractions.headers, "Catalog")) throw new Error("Catalog changed");
      // Valide les deux listes ensemble et prépare les liens de navigation et les fiches par ville.
      return parseCatalog(cities.data, attractions.data, release);
    },
    // Pendant cinq minutes, React Query considère le résultat comme frais.
    staleTime: 5 * 60_000,
    // En cas d’échec, évite les nouvelles tentatives automatiques à chaque montage d’un composant.
    retry: false,
    retryOnMount: false,
  });
  // Les fichiers JSON intégrés assurent le premier affichage tant que le cache ne contient aucun résultat valide.
  return query.data ?? bundledCatalog;
}
