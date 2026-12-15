# How the planner chooses three itineraries

The [shared planner](../shared/planner.mjs) takes a validated trip and an ordered catalog of eight cities. The React client requests all three proposals from the [journey API](API.md#journeys) and uses the same calculation locally while waiting or during an outage. Express reads the guides from MongoDB and recalculates before saving a selection.

## Choose the cities

Keep the departure fixed. A stay in one city visits only the departure. When the traveler specifies stops, visit exactly those additional cities once each, in the order that best fits the ranking below. With no stops and no single-city request, add `min(7, floor(days / 2))` cities from the other seven.

Generate every possible order of the additional cities. Routes end at the last stop. For a pool of `m` cities and `k` stops there are `m! / (m − k)!` orders, at most 5,040. One city gives a single route with zero distance.

## Rank the routes

For each pair of consecutive city centers, compute the Haversine distance in kilometers with latitude `φ` and longitude `λ` in radians.

```text
a = sin²((φ₂ − φ₁) / 2) + cos(φ₁) × cos(φ₂) × sin²((λ₂ − λ₁) / 2)
distance = 2 × 6371 × asin(sqrt(min(1, a)))
```

Sum the distances along each route, then round the total to the nearest kilometer. Sort in ascending order. Ties retain the enumeration order from the catalog or the supplied list of stops. These distances are geographical estimates and exclude road conditions, timetables and traffic.

Choose the shortest route for each distinct set of cities until there are three choices. If fewer sets are possible, fill the remaining places with other orders ranked by distance. If there are fewer than three routes, cycle through the available ones.

## Assign days and visits

Allocate `floor(days / numberOfCities)` days to each city. Give one additional day to successive cities until all days are assigned. Start distributing extra days at the first city for option 0, the second for option 1 and the third for option 2, wrapping around as needed. Each city contributes the highlight at the same index as the option. Even a single-city trip offers three visits.

## Example

For [six days starting in Tanger](http://localhost:5173/circuit?depart=tanger&jours=6), the planner considers 210 orders of three additional cities and produces the following results with the seed data.

| Option | Route | Days per city | Distance |
| --- | --- | --- | --- |
| 0 · Les incontournables | Tanger → Chefchaouen → Fès → Meknès | 2, 2, 1, 1 | 265 km |
| 1 · Au fil des ruelles | Tanger → Chefchaouen → Meknès → Rabat | 1, 2, 2, 1 | 347 km |
| 2 · Les belles échappées | Tanger → Chefchaouen → Rabat → Casablanca | 1, 1, 2, 2 | 363 km |

The [server tests](../server/tests/planner.test.js) check these routes, single-city visits, manual stops and all eight cities. The [client tests](../client/trip.test.mjs) check durations, all departures and shareable links.
