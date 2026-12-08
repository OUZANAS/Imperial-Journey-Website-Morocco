# Imperial Journey Morocco

Imperial Journey Morocco is a web development project about Fès, Meknès, Rabat and Marrakech. The existing site presents the four cities, their arts, music and cinema. The academic feature will help visitors choose an efficient order for the cities they want to visit, then track attractions in a saved travel journal.

This branch contains Phase 0 and Phase 1. The original React/TypeScript site runs from `client/` and a separate Node.js/Express API serves a health endpoint from `server/`. React Router, Vite, Tailwind CSS and the existing media and interactions are in place. The roadmap covers the JavaScript conversion, MongoDB with Mongoose, the optimizer and journey persistence.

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

The existing circuit and collection use prototype data. Several footer links currently reach the site's 404 page. Photos, fonts and videos depend on third-party services. See the [audit](docs/AUDIT.md) for details.

[Project](docs/PROJECT.md) · [Roadmap](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) · [Algorithm](docs/ALGORITHM.md) · [Defense guide](docs/DEFENSE.md)
