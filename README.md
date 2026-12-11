# Imperial Journey Morocco

Imperial Journey Morocco is a web development project about Fès, Meknès, Rabat and Marrakech. The existing site presents the four cities, their arts, music and cinema. The academic feature will help visitors choose an efficient order for the cities they want to visit, then track attractions in a saved travel journal.

The UI refresh builds on Phase 1. The French React/TSX site runs from `client/` and Express serves a health endpoint from `server/`. The roadmap covers the separate JavaScript migration, MongoDB with Mongoose, the optimizer and journey persistence.

## Local setup

Use Node.js 22 or newer and npm. From the repository root on the migration branch:

```sh
npm --prefix client ci
npm --prefix server ci
cp client/.env.example client/.env
cp server/.env.example server/.env
```

On Windows PowerShell, use `Copy-Item` in place of `cp` if needed. Local environment files are ignored by Git. Vite listens on port 5173 and forwards `/api` to `API_PROXY_TARGET`. Express listens on the loopback address at port 5000. If you change its port, update the client proxy target to match. `CLIENT_URL` sets the permitted browser origin for direct API requests.

Run each command in its own terminal at the repository root:

```sh
npm --prefix client run dev
```

```sh
npm --prefix server run dev
```

Open [the website](http://localhost:5173) and [the API health check through Vite](http://localhost:5173/api/health). The website can also run independently. The MongoDB URI in the example is reserved for Phase 3. Database setup, MongoDB Compass and a repeatable seed command will be documented when the models and seed script exist.

## Checks

```sh
curl -fsS http://127.0.0.1:5000/api/health
curl -fsS http://localhost:5173/api/health
npm --prefix client run build
npm --prefix client run lint
```

Both health requests should return `{"status":"ok"}`. The direct request can also be run from Postman. The health response covers the Express process. Lint currently reports three baseline errors cataloged in the audit. The production frontend output is `client/dist/`. Serve it with a fallback to `index.html` for client routes. The development proxy is supplied by Vite. A future deployment that uses relative API URLs needs its own `/api` routing.

## Route optimizer

The planned optimizer holds the departure city fixed, tries all orders of the other selected cities and totals the Haversine distances between consecutive stops. Four cities give at most six candidate orders. An optional final leg returns to the departure city. Distances are geographical estimates. Road distances, travel times and traffic are outside the model. Node's built-in test runner will verify the service in Phase 5.

## Repository layout

| Path | Role |
| --- | --- |
| `client/` | Existing site and its frontend build configuration |
| `server/` | Express API bootstrap, environment template and independent npm lockfile |
| `docs/` | Baseline audit, migration roadmap and technical plans |
| `supabase/` | Legacy project metadata retained until Phase 2 |

## UI refresh

- The homepage introduces the four city pages, three cultural dossiers and the circuit. The shared header and footer use one set of navigation destinations. All public route URLs are retained.
- `EditorialHeader.tsx`, `EditorialPhoto.tsx`, and `CityDetails.tsx` provide the repeated page structure. `editorial.css` sets layout and city accents, and local photographs are bundled in two sizes with a source and license register at /credits-photos.html. The home cover is an original generated illustration. Video embeds and web fonts use third-party services.
- `Circuit.tsx` presents the preset itinerary. The map and timeline read the same array. `Collection.tsx` filters 14 attraction entries with local React state. Neither preview requires a backend call.
- Phase 1 emphasized animation on the homepage, used a rotating preset chart for Circuit and presented mock badges in Collection. The refresh makes the first screen readable immediately, provides a selectable timeline, and shows the actual catalog results. Each city header links directly to its playable workshop at `#atelier`. Visitors rotate zellige tiles in Fès, exchange fragments of Bab Mansour in Meknès, spell Rabat in Arabic, and compose a three-note perfume in Marrakech. Each workshop offers a hint, replay, and a link onward.

See the [current code audit](docs/AUDIT-ACTUEL.md), [technical presentation PDF](docs/GUIDE-TECHNIQUE.pdf), [French defense guide](docs/DEFENSE.md), [photo credits](docs/PHOTOS.md), and [Phase 1 audit](docs/AUDIT.md).

The refresh was verified in Chrome at 1440 px and 390 px across the 11 public routes and the catch-all. Checks covered direct loading, navigation, tab selection and keyboard arrows, circuit selection and playback, journal search, filters and reset, the Meknès puzzle selectors, the Marrakech perfume panel, reduced-motion calligraphy, and the local photo fallback. Third-party requests were blocked in the browser checks, so those checks do not confirm remote fonts, legacy photos, or video playback.

A clean local checkout passed both npm installs, the production build, TypeScript checks and Express syntax checks. Direct and proxied health requests returned HTTP 200 and the expected JSON. Lint reproduced the Phase 1 baseline of three errors and seven warnings. Neither package has a test script.

[Project](docs/PROJECT.md) · [Roadmap](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) · [Algorithm](docs/ALGORITHM.md) · [Defense guide](docs/DEFENSE.md)
