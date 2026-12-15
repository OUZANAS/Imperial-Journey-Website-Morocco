# API

## Health checks

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | `200` with `{"status":"ok"}` when Express handles the request |
| GET | `/api/ready` | `200` with `{"status":"ready"}` after a successful MongoDB ping, otherwise `503` with `{"status":"unavailable"}` |

Test with Postman or `curl -i http://127.0.0.1:5000/api/ready`. Neither endpoint requires parameters, a request body or credentials. The health endpoint remains available while MongoDB is starting or offline. Readiness checks database connectivity only. It does not check for seeded catalog data.

## Public catalog

Start MongoDB, [load the seed data](DATABASE.md#populate-and-verify-the-catalog) and run `npm --prefix server run dev`. The endpoints accept GET requests without credentials. All successful catalog responses include `X-Catalog-Version: 1`. This is the release number shared by the two lists, maintained in [the catalog service](../server/src/services/catalog.js). Bump it when publishing a revised catalog.

| Endpoint | Result |
| --- | --- |
| [GET /api/cities](http://127.0.0.1:5000/api/cities) | Array of eight city guides in display order |
| [GET /api/cities/fes](http://127.0.0.1:5000/api/cities/fes) | One guide matching the exact `:slug` from the list |
| [GET /api/attractions](http://127.0.0.1:5000/api/attractions) | Array of 26 directory entries in display order, optionally filtered |
| [GET /api/attractions/fes:bab-boujloud](http://127.0.0.1:5000/api/attractions/fes:bab-boujloud) | One attraction matching the public `:id` from the list |

List endpoints return JSON arrays. Each detail endpoint returns the same object found in the list. Both lists use one-based `displayOrder` values. Filtering retains the original positions. MongoDB metadata is excluded.

### City guides

Use a lowercase route slug such as `fes` or `chefchaouen` in `GET /api/cities/:slug`. Each guide contains the French and Arabic names, region, heading, introduction, coordinates, color, photo key, game label, film title and YouTube identifier. The three `places` are ordered objects with `name` and `description`. Their positions correspond to the planner's three suggestions.

### Attractions

Use the returned `id` in `GET /api/attractions/:id`. It combines the city slug and the attraction slug with a colon so that places with the same name in different cities have distinct links. A URL-encoded colon (`%3A`) works too.

Example response from `GET /api/attractions/fes:bab-boujloud`

```json
{
  "id": "fes:bab-boujloud",
  "citySlug": "fes",
  "slug": "bab-boujloud",
  "displayOrder": 1,
  "name": "Porte Bab Boujloud",
  "description": "La porte bleue emblématique de la médina de Fès, construite en 1913.",
  "category": "Monument"
}
```

The directory accepts one `city` and one `category` query parameter. Both are optional. Matching ignores surrounding whitespace, letter case and accents. Categories are `Monument`, `Artisanat`, `Culture` and `Balade`.

| Example | Result with the included seed |
| --- | --- |
| [All places in Fès](http://127.0.0.1:5000/api/attractions?city=fes) | Four entries |
| [All walks](http://127.0.0.1:5000/api/attractions?category=balade) | Twelve entries |
| [Monuments in Fès](http://127.0.0.1:5000/api/attractions?city=F%C3%A8s&category=Monument) | Three entries matching both filters |
| [Culture in Tanger](http://127.0.0.1:5000/api/attractions?city=tanger&category=Culture) | HTTP 200 and an empty array |

### Errors

Catalog errors use a JSON object with an `error` string. For example, a missing guide returns `{"error":"City not found"}`.

| Status | Meaning |
| --- | --- |
| 400 | Malformed attraction identifier, invalid URL encoding, or unsupported, unknown, blank or repeated attraction filter |
| 404 | Missing guide or attraction, or an unmatched route |
| 503 | MongoDB disconnected, unreachable or unable to complete the query in time |
| 500 | Unexpected server error |

Run `npm --prefix server test` for the offline suite. Run `npm --prefix server run test:catalog` to compare the live catalog with the included seed using a temporary HTTP listener.

## Journeys

Use the same browser profile or Postman cookie jar for all requests. Prefer relative `/api` URLs through Vite. A browser calling another port directly must use `credentials: "include"` and the same hostname. Set `CLIENT_URL` to the exact frontend origin, including the port. In production use HTTPS and `NODE_ENV=production`.

| Method and path | Result |
| --- | --- |
| POST `/api/journeys/optimize` | `200` and an array of three proposals. This does not save a trip or set a cookie. |
| GET `/api/journeys/current` | `200` and the saved snapshot, or JSON `null` when there is no current journey |
| PUT `/api/journeys/current` | `201` on first save, `200` on replacement or identical retry. Returns the saved snapshot. |
| DELETE `/api/journeys/current` | `204` with no body. Clears the cookie even when there was no saved trip. |

### Calculate and save

Send JSON with `Content-Type: application/json`, up to 4 KiB. For example, POST this request to `/api/journeys/optimize`.

```json
{"start":"tanger","days":6,"stops":[],"stay":false}
```

`start` is an exact city slug and `days` is an integer from 1 to 30. Optional `stops` defaults to an empty array, allowing automatic suggestions. If supplied, additional cities must be distinct, exclude the departure and allow at least one day per city. Set `stay` to `true` with no stops to stay in the departure city. It defaults to `false`.

Each proposal has a `title`, a rounded `distance` in kilometers and ordered `legs`. Each leg has a `city` slug, inclusive `first` and `last` day numbers and a `place` with `name` and `description`. The seeded example produces [three itineraries](ALGORITHM.md#example) of 265, 347 and 363 km.

To save the second proposal, PUT this body to `/api/journeys/current`.

```json
{"start":"tanger","days":6,"stops":[],"stay":false,"selectedOption":1,"catalogVersion":1,"plannerVersion":1}
```

`selectedOption` is required and zero-based (0, 1 or 2). The two versions are optional. Copy the numeric values of `X-Catalog-Version` and `X-Planner-Version` from the calculation response to detect changes between preview and save. The server recalculates the selection from MongoDB and rejects extra fields, including client-supplied legs, distance or owner identity.

The [saved snapshot](DATABASE.md#saved-journeys) includes the inputs, selected proposal, versions, `revision`, `createdAt`, `updatedAt` and `expiresAt`. A first save sets an `HttpOnly` cookie for this browser. A shared `/circuit` link contains only the planning choices. Clearing the cookie loses access to the saved copy. Use DELETE to remove the copy from MongoDB.

### Checking the preview and the saved copy

The comparison and the saved journey have separate `ETag` values. Copy each value exactly, including its quotation marks. Use both checks when replacing a trip.

| Source | Request header | What it checks |
| --- | --- | --- |
| POST `/api/journeys/optimize` response | `X-Preview-ETag` on PUT | The three proposals the visitor saw still match the server's recalculation, including dates, distances and recommended places. |
| GET or PUT `/api/journeys/current` response with a saved journey | `If-Match` on PUT or DELETE | Another tab has not replaced or removed this saved revision. |
| GET returns `null` | `If-None-Match: *` on PUT | A first save should only succeed if there is still no journey for this browser identity. |

These headers are optional for compatibility. Without `X-Preview-ETag`, the API saves the latest calculation even if a guide was edited without a version change. An identical save keeps the same revision and expiry.

If the comparison has changed, PUT returns `409` and leaves the previous trip untouched. Keep the local choice, fetch fresh proposals and let the traveler review them before submitting again. For a conflicting saved revision, reload the saved trip before retrying.

Errors have a JSON `error` string.

| Status | Meaning and action |
| --- | --- |
| 400 | Check the JSON, city slugs, duration, stops, option and field names. |
| 403 | The write came from a browser origin other than `CLIENT_URL`. |
| 409 | The preview, catalog or planner version changed, or a concurrent write won. Refresh the proposals or reload the saved journey before retrying. |
| 412 | The supplied condition failed. Reload the saved journey before replacing or deleting it. |
| 413 / 415 | The body exceeds 4 KiB or uses an unsupported encoding. |
| 503 | MongoDB or the required city catalog is unavailable. |

Run `npm --prefix server run test:journeys` to exercise the save lifecycle against a temporary local database.
