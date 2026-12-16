import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { suggestions, tripQuery, type Trip } from "@/lib/trip";
import { optimize } from "@/services/journeyService";
import { useCatalog } from "./useCatalog";

/** Fournit les parcours de l’API ou leur équivalent calculé dans le navigateur. */
export function useSuggestions(trip: Trip | null) {
  const { cityStories, version } = useCatalog();
  const comparison = useQuery({
    // La version et les préférences séparent les résultats en cache. Changer de carte conserve les mêmes propositions.
    queryKey: ["suggestions", version, trip && tripQuery(trip)],
    // Une URL invalide donne un voyage nul. Dans ce cas aucun POST ne doit partir.
    enabled: !!trip,
    queryFn: async ({ signal }) => {
      const result = await optimize(trip, signal);
      // Évite de mélanger les étapes d’une nouvelle publication avec les guides déjà affichés.
      if (result.preview.catalogVersion !== version) throw new Error("Catalog changed");
      return result;
    },
    retry: false,
    staleTime: 5 * 60_000,
  });
  // useMemo conserve le calcul local entre les rendus tant que les données dont il dépend restent identiques.
  const plans = useMemo(() => comparison.data?.plans ?? (trip ? suggestions(trip, cityStories) : []),
    [comparison.data, trip, cityStories]);
  // La page utilise refresh après une modification du catalogue. Seule une réponse du serveur fournit preview.
  return { plans, preview: comparison.data?.preview, refresh: comparison.refetch };
}
