import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { suggestions, tripQuery, type Trip } from "@/lib/trip";
import { optimize } from "@/services/journeyService";
import { useCatalog } from "./useCatalog";

export function useSuggestions(trip: Trip | null) {
  const { cityStories, version } = useCatalog();
  const comparison = useQuery({
    queryKey: ["suggestions", version, trip && tripQuery(trip)],
    enabled: !!trip,
    queryFn: async ({ signal }) => {
      const result = await optimize(trip, signal);
      if (result.preview.catalogVersion !== version) throw new Error("Catalog changed");
      return result;
    },
    retry: false,
    staleTime: 5 * 60_000,
  });
  const plans = useMemo(() => comparison.data?.plans ?? (trip ? suggestions(trip, cityStories) : []),
    [comparison.data, trip, cityStories]);
  return { plans, preview: comparison.data?.preview, refresh: comparison.refetch };
}
