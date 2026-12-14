# Rihla · Morocco travel planner

Rihla is a French-language travel planner. Visitors can start in Marrakech, Chefchaouen, Fès, Essaouira, Tanger, Rabat, Casablanca or Meknès. They can open any guide without first creating an itinerary. Each guide includes three walks or sights, a YouTube film, an interactive game and a silent local tutorial.

The React and TypeScript client works independently. Express provides the optional health endpoint.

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
npm --prefix client test
npm --prefix client run build
npm --prefix client run lint
```

Both health requests should return `{"status":"ok"}`. The direct request can also be run from Postman. The health response covers the Express process. The production frontend output is `client/dist/`. Serve it with a fallback to `index.html` for client routes. The development proxy is supplied by Vite. A future deployment that uses relative API URLs needs its own `/api` routing.

## Planning a trip

[Planner](client/src/components/Planner.tsx) collects a departure, a duration of 1–30 days and optional additional stops. Visitors can also opt to spend the full trip in one city. [/circuit](http://localhost:5173/circuit?depart=tanger&jours=6) compares three suggestions. The query string carries the trip and selected option. Saving stores one trip under `rihla.trip` on the current browser. Clearing it leaves the comparison open. If storage is unavailable, the selection lasts for the current page session.

The [route algorithm](client/src/lib/trip.ts) keeps the departure fixed. It enumerates open paths through the requested cities, up to 5,040 orders for all eight. With no stops selected, it considers one additional city per two days, capped at seven. It ranks paths by the sum of straight-line Haversine distances between city centres and prioritises different sets of cities. These estimates exclude transport schedules, road conditions and traffic.

Every stop gets at least one day. The algorithm distributes extra days across the stops and varies the suggested landmarks. Trips with too few cities for three distinct orders still receive three different visits. [Planner tests](client/trip.test.mjs) check departures, short and long stays, day totals, requested cities and invalid or shared links.

## Guides, games and media

- [City data](client/src/components/cityStories.ts) supplies the menu, guides, landmarks, films and coordinates. [CityDetails](client/src/components/CityDetails.tsx) loads the privacy-enhanced YouTube player only after a user action. Playback requires connectivity. The city also links directly to its video.
- [CityWorkshop](client/src/components/games/CityWorkshop.tsx) connects each guide to a game, hints, replay and a completion note. The [original workshops](client/src/components/games/Workshops.tsx) cover zellige, a gate puzzle, lettering and perfume. The [additional games](client/src/components/games/CityGames.tsx) cover colour ordering, navigation, matching and visual rhythm.
- Each guide accepts `#atelier` as a direct link. [Silent H.264 tutorials](client/public/tutoriels) were rendered in Remotion using actual game states, French instructions and a moving tap marker. The client serves them as static MP4 files.
- The [travel journal](client/src/pages/Collection.tsx) filters 26 places. Arts, music and cinema each link to all eight guides. Fonts and photographs are local. [Image credits](client/public/credits-photos.html) include sources and licences.

## Earlier project documents

The [earlier audit](docs/AUDIT-ACTUEL.md), [pitch slides](docs/Pitch-Voyage-Imperial-Maroc.pptx), [defense notes](docs/DEFENSE.md) and [roadmap](docs/ROADMAP.md) describe the previous project and its planned phases.
