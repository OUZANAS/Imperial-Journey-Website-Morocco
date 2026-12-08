# Architecture

## Phase 1

- `client/` is the existing React site under its own Vite project. React Router owns the page URLs. The `@` alias continues to resolve to `client/src`. No page source or public asset is changed by the relocation.
- In development, Vite serves page requests on port 5173 and forwards requests whose paths start with `/api` to Express. Opening the health URL through Vite verifies this boundary. React has no API data dependency yet.
- `server/server.js` loads local environment variables, configures CORS for direct browser requests, and returns JSON for health and unmatched routes. It listens on the loopback address for local development.
- Each npm package has its own lockfile. A real production host will need SPA fallback for frontend routes and forwarding for `/api` if the client uses same-origin requests.

## Target architecture

A React event handler calls a small Fetch interface in `client/src/services/api.js`. It updates loading, success or error state while Express matches the HTTP method and path. Controllers validate request values, read or update MongoDB documents through Mongoose, and call pure services for calculations. They serialize results as JSON with an appropriate status. The client checks `response.ok` before rendering the result.

The optimizer receives validated city records and returns a result independently of Express and MongoDB. The journal routes use explicit visit/unvisit operations so retrying a request does not toggle the status twice. Add routes, controllers, models, services, scripts and tests only when a feature needs them.
