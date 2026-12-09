# Database design

The MongoDB connection, schemas and seed are planned for Phase 3. The Phase 1 server does not open a database connection. MongoDB Compass will be used to inspect local or authorized Atlas data.

| Collection | Planned fields and rules |
| --- | --- |
| Cities | Unique slug, name, title, description, image, color, approximate latitude and longitude, highlights and optional estimated visit duration in minutes. Validate coordinate ranges |
| Attractions | Name, required city reference, category, description, image, optional coordinates, visit duration in minutes and estimated cost in MAD when available |
| Journeys | Title, selected city IDs, starting city ID, return-to-start flag, optimized city ID order, total geographical distance in kilometers, visited attraction IDs, access token digest and timestamps |

An attraction belongs to one city. A journey references a subset of cities and only tracks attractions belonging to that subset. A round trip may repeat the departure ID at the end of the optimized route. Journey statistics are derived rather than stored as percentages.

Seed city records by slug and attraction records by a stable per-city identifier or unique city/name pair. Use upserts so repeat runs preserve identifiers. Review source photographs and descriptions before seeding. Leave absent costs and visit durations unset. Seeding should only touch the tourism catalog.

When a journey is created, generate a high-entropy token server-side and return it once. Store a digest and require the token for read and progress requests. Anyone possessing the token can use it. Avoid placing it in a query string or logging it. There is no account-level recovery or sharing permission model.
