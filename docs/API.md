# API

## Implemented in Phase 1

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | `200` with `{"status":"ok"}` when Express handles the request |
| Any unmatched route | Any unmatched path | `404` with `{"error":"Route not found"}` |

Test with Postman or `curl -i http://127.0.0.1:5000/api/health`. No parameters, request body or credentials are required. The response does not report MongoDB readiness.

## Planned feature contract

Example ID strings below are placeholders. Final response examples will be updated against the implementation.

| Method and path | Input | Planned result |
| --- | --- | --- |
| GET `/api/cities` | None | `200` with the four city records |
| GET `/api/cities/:slug` | A city slug such as `fes` | `200` with the city or `404` |
| GET `/api/attractions` | Optional city/category filters | `200` with matching attractions, including an empty list if there are none |
| GET `/api/attractions/:id` | Attraction ID | `200` with the item, `400` for malformed ID, or `404` |
| POST `/api/journeys/optimize` | `{"selectedCityIds":["<id1>","<id2>"],"startingCityId":"<id1>","returnToStart":false}` | `200` with route order, legs and comparison metrics, or `400` for an invalid selection |
| POST `/api/journeys` | Optimizer inputs plus `title` | `201` with the server-calculated journey and its access token, or `400` |
| GET `/api/journeys/:id` | Journey ID and bearer token | `200` with the journey and current progress, or an access or lookup error |
| PATCH `/api/journeys/:id/progress` | Journey ID, bearer token and `{"attractionId":"<id>","visited":true}` | `200` with updated progress, `400` for invalid content, or an access or lookup error |

There is no journey list route. Once implemented, access failures should avoid confirming the existence of the protected record. Journey creation recalculates metrics on the server.
