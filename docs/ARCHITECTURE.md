# Architecture

## Local development

- `client/` contains the React and TypeScript site. React Router owns page URLs. The `@` alias resolves to `client/src`.
- Vite serves the website on port 5173 and forwards `/api` requests to Express. Use the browser origin in `CLIENT_URL` for journey writes, by default `http://localhost:5173`.
- `server/server.js` starts Express on the loopback address and connects to MongoDB in the background. The server exposes the [catalog](API.md#public-catalog), [journey endpoints](API.md#journeys) and separate process and database checks. Database initialization and seeding are explicit commands.
- Both apps import [the shared planner](../shared/planner.mjs). Keep `shared/` beside `client/` when building the site and beside `server/` at runtime. The seed and the frontend fallback read the same [public data](../shared/data/).
- Each npm package has its own lockfile. In production, forward `/api` to Express before serving the SPA fallback for page routes.

## Backend structure

All paths below are relative to `server/`.

| Path | Responsibility |
| --- | --- |
| `server.js` | Start the HTTP listener and database connection. Close both on SIGINT or SIGTERM. |
| `src/config/env.js` | Load `server/.env`, read `MONGODB_URI` and provide defaults for `PORT` and `CLIENT_URL`. |
| `src/config/db.js` | Manage the Mongoose connection, retry an unsuccessful initial connection and check MongoDB with a ping. |
| `src/app.js` | Create the Express application, configure CORS and register routes before the final 404 handler. |
| `src/routes/` | Map HTTP methods and paths to controllers. The app supplies the `/api` prefix. |
| `src/controllers/` | Handle HTTP input, cookies, conditional requests, response headers and health checks. |
| `src/middleware/` | Return JSON for unknown routes, unavailable databases and unexpected errors. |
| `src/models/` | Define the City, Attraction and Journey schemas, their shared fields and validation rules. |
| `src/services/catalog.js` | Query MongoDB for public fields in display order and build stable attraction IDs. |
| `src/services/planner.js` | Validate trip inputs and catalog availability, then calculate three proposals. |
| `src/services/journeys.js` | Find journeys by browser token digest, calculate the selected plan, save its snapshot and check revisions on removal. |
| `scripts/init-models.js` | Create missing collections and indexes with `npm --prefix server run db:init`. |
| `../shared/data/` | Store the ordered city guides and attraction directory for the seed and browser fallback. |
| `scripts/catalog.js` | Validate the catalog, check city references and determine which records need changes. |
| `scripts/seed.js` | Run `npm --prefix server run seed` to populate and verify the two catalog collections. |
| `tests/` | Validate documents in memory and exercise the Express app on a temporary port with Node's test runner. |
| `integration/catalog.js` | Compare the live read-only API with the seeded catalog using `npm --prefix server run test:catalog`. |
| `integration/journeys.js` | Exercise journey writes and API restarts in an isolated local database with `npm --prefix server run test:journeys`. |

Run `npm --prefix server test` from the repository root. Tests import `createApp` directly, so they can run alongside the development server.

## Frontend integration

The [HTTP client](../client/src/services/api.ts) uses same-origin Fetch with a six-second timeout. TanStack Query cancels obsolete catalog and planner requests. Zod validates the returned data before it reaches the pages.

| Module | Responsibility |
| --- | --- |
| [useCatalog](../client/src/hooks/useCatalog.ts) | Load cities and attractions together, check their release numbers and expose one cached result for five minutes. The bundled catalog renders immediately and remains available on errors. |
| [useSuggestions](../client/src/hooks/useSuggestions.ts) | Cache all three proposals by catalog version and ordered trip inputs. Switching the option reuses the result. The shared planner runs locally while waiting or if the request fails. |
| [journeyService](../client/src/services/journeyService.ts) | Validate the selected itinerary, dates and city order and send [preview and saved journey tags](API.md#checking-the-preview-and-the-saved-copy) with writes. |
| [savedTrip](../client/src/lib/savedTrip.ts) | Preserve local choices, serialize saves and removals, and reconcile the browser copy with the server. |
| [useSavedTrip](../client/src/hooks/useSavedTrip.ts) | Share one state between the navigation, circuit page and city guides. The app checks for changes on startup, focus, reconnection and storage events. |

### Save and recovery

`rihla.trip` retains the original shareable query. `rihla.trip.sync` holds the selected plan, revision, preview metadata and any pending action. The anonymous cookie remains separate. A local trip from an older browser session needs explicit synchronization. A direct `/circuit` visit waits for the current journey when the local cache is empty. An explicit trip query always controls which comparison opens.

On a save or removal, the browser immediately updates the current page and local storage. The app first checks the remote snapshot in case an earlier write succeeded despite a lost response. A pending removal hides the previous trip across reloads. If the saved revision changed, the visitor can load the latest copy. If the preview changed, the visitor can review the new itinerary before confirming. An outage leaves the pending action available for retry. When browser storage is blocked, the in-memory copy lasts only for the current page session.

The [browser suite](../client/integration/site.mjs) runs the built frontend through a Vite preview proxy with Express and a temporary local MongoDB database. Run `npm --prefix client run build` followed by `npm --prefix client run test:integration`. Set `RIHLA_BASELINE` to a previous build directory to include full-page comparisons. Relative paths resolve from `client/`.
