import { useQuery } from "@tanstack/react-query";
import { bundledCatalog, parseCatalog } from "../components/cityStories";
import { request, version } from "../services/api";

export function useCatalog() {
  const query = useQuery({
    queryKey: ["catalog"],
    queryFn: async ({ signal }) => {
      const [cities, attractions] = await Promise.all([
        request("cities", { signal }),
        request("attractions", { signal }),
      ]);
      const release = version(cities.headers, "Catalog");
      if (release !== version(attractions.headers, "Catalog")) throw new Error("Catalog changed");
      return parseCatalog(cities.data, attractions.data, release);
    },
    staleTime: 5 * 60_000,
    retry: false,
    retryOnMount: false,
  });
  return query.data ?? bundledCatalog;
}
