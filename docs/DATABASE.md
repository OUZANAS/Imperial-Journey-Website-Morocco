# Database design

## Current connection

Express uses Mongoose to connect to the database selected by `MONGODB_URI` in `server/.env`. The example selects `imperial_journey` on the local MongoDB service. Starting the API and calling `GET /api/ready` do not create collections or insert records.

If the URI is missing, set it and restart the API. With a configured URI, the first connection attempt uses a five-second server selection timeout. A failed attempt is retried after five seconds. Once connected, Mongoose handles reconnection after an interruption. See the [Mongoose connection guide](https://mongoosejs.com/docs/connections.html#error-handling).

Use `GET /api/health` to check Express independently and `GET /api/ready` to check MongoDB. A readiness ping has a two-second deadline. A 503 response can indicate that the initial connection is still in progress, MongoDB is unreachable or the URI needs correction.

## Initialize the models

From the repository root, run `npm --prefix server run db:init`. The [initialization script](../server/scripts/init-models.js) connects once, waits for each Mongoose model to initialize, lists the indexes and reports the estimated document counts. It leaves existing records and indexes in place. A new database should have three empty collections. Refresh the database list in MongoDB Compass to inspect them.

Run `npm --prefix server test` to check validation in memory without connecting to MongoDB. Unique indexes enforce uniqueness across documents when MongoDB handles a write.

## Collections

| Model | Collection | Unique keys besides `_id` |
| --- | --- | --- |
| [City](../server/src/models/City.js) | `cities` | `slug` and `displayOrder` separately |
| [Attraction](../server/src/models/Attraction.js) | `attractions` | The pair `(citySlug, slug)` and the directory-wide `displayOrder` |
| [Journey](../server/src/models/Journey.js) | `journeys` | `ownerDigest` |

All three models record `createdAt` and `updatedAt`. The [shared fields](../server/src/models/fields.js) use the eight city slugs from the public routes. Catalog display positions start at 1.

### City guides and attractions

City stores the French and Arabic names, heading, region, introduction, coordinates, color, photo key, game label, film title and YouTube ID. Each city has exactly three ordered `places` with a `name` and `description`. The position selects the highlight for itinerary option 0, 1 or 2. The frontend represents each highlight as a pair of strings in the same order.

Attraction stores the independently searchable directory. Its `citySlug` matches `City.slug` through the `city` virtual. Categories are `Monument`, `Artisanat`, `Culture` and `Balade`. Optional coordinates must be supplied together. Leave unknown visit times and costs unset. A known cost of zero means free admission.

### Saved journeys

Journey keeps `start`, `days` (1–30), requested `stops`, `stay` and `selectedOption` (0–2). The selected plan's `title`, rounded straight-line `distance` in kilometers and ordered `legs` preserve the original recommendation. Each leg stores its city slug, inclusive `first` and `last` days and a copy of its recommended place.

Document validation checks that the journey begins at the departure city, visits each requested city once and covers all days without gaps or overlaps. A single-city stay has zero distance. `catalogVersion` and `plannerVersion` record which data and calculation produced the trip. Reading a saved trip returns the stored version even after the catalog changes.

The [journey API](API.md#journeys) assigns a random 32-byte token on first save. It sends the token in the `rihla.journey` [cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) with `HttpOnly`, `SameSite=Lax` and path `/api/journeys/current`. Production adds `Secure`. MongoDB stores only the token's SHA-256 digest. A unique index on `ownerDigest` allows one journey per browser identity. The JSON response omits both the digest and MongoDB ID.

The service uses `save()` with [Mongoose optimistic concurrency](https://mongoosejs.com/docs/guide.html#optimisticConcurrency) and checks the same `revision` when deleting. Changed saves increment the revision. Repeating the same selection leaves the document unchanged.

New and changed saves set `expiresAt` and the cookie expiry to 365 days from the write. The API ignores expired records immediately. MongoDB removes them in the background using a [TTL index](https://www.mongodb.com/docs/manual/core/index-ttl/). For databases initialized before journey persistence, rerun `npm --prefix server run db:init` and check for `expiresAt_1`. It leaves records without an expiry date untouched.

Run `npm --prefix server run test:journeys` with MongoDB listening on `127.0.0.1:27017`. It creates a randomly named `rihla_test_…` database, checks browser isolation, persistence across an API restart, replacement, conflicts, deletion and expiry, then drops only that temporary database. This suite ignores `MONGODB_URI`.

## Populate and verify the catalog

From the repository root, confirm the target in `server/.env` and run `npm --prefix server run seed`. This is a separate command from starting Express. It requires MongoDB and the server dependencies. The client can stay offline.

| Seed input | Expected contents on a fresh database | Stable key |
| --- | --- | --- |
| [cities.json](../shared/data/cities.json) | 8 cities with 3 ordered highlights each | `slug` |
| [attractions.json](../shared/data/attractions.json) | 26 directory entries, including 12 walks from the guides | `citySlug` and `slug` together |

The database seed and the [bundled browser catalog](../client/src/components/cityStories.ts) read these same public files. Keep slugs stable when editing text. The position in each file sets the one-based `displayOrder`. Publish a new version in the server's catalog service and the bundled catalog when releasing changes. Live MongoDB edits appear after a fresh catalog request. Running the seed again restores the corresponding fields from the files.

The command validates both input files and checks city references, duplicate keys and occupied display positions before writing. An occupied position belonging to another record stops the import so that the conflict can be resolved explicitly. Missing records are inserted and changed records are updated in place. The script leaves unrelated fields and records alone and never writes to `journeys`.

After each collection is written, the script reads it back and checks every seeded field. A second run with the same inputs should report zero inserts, zero updates and 34 unchanged documents across the two collections. In MongoDB Compass, refresh the collections and sort by `displayOrder` ascending to see the original order. The 24 guide highlights are stored inside city documents.
