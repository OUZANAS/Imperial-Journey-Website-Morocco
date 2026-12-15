export function buildPlans<City extends string, Place>(
  trip: { start: City; days: number; stops?: readonly City[]; stay?: boolean },
  cities: Record<City, { lat: number; lon: number; places: readonly Place[] }>,
): {
  title: string;
  distance: number;
  legs: { city: City; first: number; last: number; place: Place }[];
}[];
