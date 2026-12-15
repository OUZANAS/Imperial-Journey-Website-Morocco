# Rihla · Morocco travel planner

Rihla is a French-language travel planner. Visitors can start in Marrakech, Chefchaouen, Fès, Essaouira, Tanger, Rabat, Casablanca or Meknès. They can open any guide without first creating an itinerary. Each guide includes three walks or sights, a YouTube film, an interactive game and a silent local tutorial.

The React and TypeScript client uses Express to load the tourism catalog, calculate itineraries and save one journey per browser in MongoDB through Mongoose. The site can still show the bundled guides, filter the directory, plan trips and keep a local copy when the API is unavailable.

## Project documents in French

- The [project report](docs/Rapport-Voyage-Imperial-Maroc.pdf) illustrates the eight-city experience, compares three six-day trips from Tanger and explains the design choices.
- The [technical guide](docs/GUIDE-TECHNIQUE.pdf) covers the planner, game logic, React components, Express endpoints, checks and a five-minute demonstration.

## Local setup

Use Node.js 22.6 or newer and npm. From the repository root run

```sh
npm --prefix client ci
npm --prefix server ci
cp client/.env.example client/.env
cp server/.env.example server/.env
```

On Windows PowerShell, use `Copy-Item` in place of `cp` if needed. Skip the copy steps for existing environment files. Local environment files are ignored by Git. Vite listens on port 5173 and forwards `/api` to `API_PROXY_TARGET`. Express listens on the loopback address at port 5000. If you change its port, update the client proxy target to match. Set `CLIENT_URL` to the exact browser origin, including the port, so Express accepts saves and removals. The default is `http://localhost:5173`.

For database connectivity, start your local MongoDB service. The example `MONGODB_URI` points to `mongodb://127.0.0.1:27017/imperial_journey`. To use another instance, change `MONGODB_URI` in `server/.env` and restart the API. Keep the URI on the server.

To create the [MongoDB collections and indexes](docs/DATABASE.md) for cities, attractions and journeys, run the following from the repository root. Rerun it on older installations to add the journey expiry index.

```sh
npm --prefix server run db:init
```

The command reports the indexes and approximate document count for each collection. To populate the tourism catalog in the database selected by `server/.env`, run

```sh
npm --prefix server run seed
```

The [seed script](server/scripts/seed.js) loads eight cities with 24 embedded highlights and 26 directory entries. It verifies the saved values and skips unchanged records on later runs. It leaves journeys untouched. The [shared catalog](shared/data/) also supplies the browser fallback.

Run each command in its own terminal at the repository root.

```sh
npm --prefix client run dev
```

```sh
npm --prefix server run dev
```

Open [the website](http://localhost:5173), [API health](http://localhost:5173/api/health) and [MongoDB readiness](http://localhost:5173/api/ready). The website can also run independently.

## Catalog API

With MongoDB seeded and Express running, open [all cities](http://127.0.0.1:5000/api/cities), [the Fès guide](http://127.0.0.1:5000/api/cities/fes), [monuments in Fès](http://127.0.0.1:5000/api/attractions?city=fes&category=Monument) or [Porte Bab Boujloud](http://127.0.0.1:5000/api/attractions/fes:bab-boujloud). The same paths work through Vite on port 5173. See the [API reference](docs/API.md) for filters, public identifiers and error responses.

## Journey API

[POST `/api/journeys/optimize`](docs/API.md#calculate-and-save) calculates three itineraries without saving them. Use PUT, GET and DELETE on `/api/journeys/current` to save or replace, reopen and remove a journey. The API identifies the browser with an anonymous cookie. A saved journey expires 365 days after creation or the last change.

Choose **Garder ce voyage** to save the selected option locally and in MongoDB. **Mon voyage** returns to the chosen itinerary. **Retirer ce voyage** removes it and leaves the comparison open. Journeys saved before integration stay local until the traveler selects **Synchroniser ce voyage**. Opening a shared link never saves that itinerary automatically.

During an outage, pending changes survive reloads when browser storage is available. The app retries on reload, when the window regains focus, when the browser comes online or when the visitor chooses **Réessayer**. A pending removal hides the older server copy. The app requests review when the proposals or the saved revision have changed. See [how sync works](docs/ARCHITECTURE.md#frontend-integration).

## Checks

```sh
curl -fsS http://127.0.0.1:5000/api/health
curl -fsS http://localhost:5173/api/health
curl -i http://127.0.0.1:5000/api/ready
npm --prefix server test
npm --prefix client test
npm --prefix client run build
npm --prefix client run lint
```

Both health requests should return `{"status":"ok"}`. The readiness endpoint returns HTTP 200 with `{"status":"ready"}` after a successful MongoDB ping or HTTP 503 with `{"status":"unavailable"}` while disconnected. The [backend tests](server/tests/) run without MongoDB or a running development server. See the [backend folder guide](docs/ARCHITECTURE.md#backend-structure) for where to add features.

- `npm --prefix server run test:catalog` checks the catalog and itinerary calculation against a seeded `MONGODB_URI`. This suite performs no writes.
- `npm --prefix server run test:journeys` creates and removes its own temporary database on local MongoDB at `127.0.0.1:27017`. It verifies saving, reloading after an API restart, replacement, browser isolation, stale edits, removal and expiry.
- After `npm --prefix client run build`, run `npm --prefix client run test:integration` with both packages installed, local MongoDB and Chrome available. Playwright launches a fresh headless browser against the production build, an Express server and an isolated temporary database. Set `BROWSER_CHANNEL` to `msedge` to use Edge. Set `RIHLA_BASELINE` to a previous build directory to compare five pages at three screen widths.

Keep `shared/` available during the frontend build and alongside `server/` at runtime. Serve `client/dist/` with a fallback to `index.html` for client routes. Vite proxies `/api` in development. In production, forward `/api` to Express, use HTTPS, set `NODE_ENV=production` and set `CLIENT_URL` to the website's origin.

## Planning a trip

[Planner](client/src/components/Planner.tsx) collects a departure, a duration of 1–30 days and optional additional stops. Visitors can also opt to spend the full trip in one city. [/circuit](http://localhost:5173/circuit?depart=tanger&jours=6) compares three suggestions. The query string carries the trip and selected option. The browser retains the selection under `rihla.trip`. If local storage is blocked, the app keeps the selection in memory and still tries to save it through the API.

The [route algorithm](docs/ALGORITHM.md) keeps the departure fixed. It enumerates open paths through the requested cities, up to 5,040 orders for all eight. With no stops selected, it considers one additional city per two days, capped at seven. It ranks paths by the sum of straight-line Haversine distances between city centres and prioritises different sets of cities. These estimates exclude transport schedules, road conditions and traffic.

Every stop gets at least one day. The algorithm distributes extra days across the stops and varies the suggested landmarks. Trips with too few cities for three distinct orders still receive three different visits. [Planner tests](client/trip.test.mjs) check departures, short and long stays, day totals, requested cities and invalid or shared links.

## Guides, games and media

- [City data](client/src/components/cityStories.ts) supplies the menu, guides, landmarks, films and coordinates. [CityDetails](client/src/components/CityDetails.tsx) loads the privacy-enhanced YouTube player only after a user action. Playback requires connectivity. The city also links directly to its video.
- [CityWorkshop](client/src/components/games/CityWorkshop.tsx) connects each guide to a game, hints, replay and a completion note. The [original workshops](client/src/components/games/Workshops.tsx) cover zellige, a gate puzzle, lettering and perfume. The [additional games](client/src/components/games/CityGames.tsx) cover colour ordering, navigation, matching and visual rhythm.
- Each guide accepts `#atelier` as a direct link. [Silent H.264 tutorials](client/public/tutoriels) were rendered in Remotion using actual game states, French instructions and a moving tap marker. The client serves them as static MP4 files.
- The [travel journal](client/src/pages/Collection.tsx) filters 26 places. Arts, music and cinema each link to all eight guides. Fonts and photographs are local. [Image credits](client/public/credits-photos.html) include sources and licences.

## Earlier project documents

The [earlier audit](docs/AUDIT-ACTUEL.md), [pitch slides](docs/Pitch-Voyage-Imperial-Maroc.pptx), [defense notes](docs/DEFENSE.md) and [roadmap](docs/ROADMAP.md) describe the previous project and its planned phases.
