# Development roadmap

| Phase | Task | Depends on | Completion criteria |
| --- | --- | --- | --- |
| 0 | Audit the existing site | Clean baseline and course guide if available | Audit records routes, dependency usage, data, findings and baseline checks |
| 1 | Initialize client and server structure | 0 | Dedicated local branch, reproducible installs, preserved site build and working health endpoint |
| 2 | Convert reachable frontend code to JSX and simplify | 1 | All routes retain their main behavior and visual theme. Unused generated tooling and dependencies are removed |
| 3 | Connect MongoDB and seed the tourism catalog | 2 and a local or Atlas instance | The three schemas are clear. Re-running the seed updates catalog entries without creating duplicates or wiping journeys |
| 4 | Expose REST routes | 3 | Health and catalog routes work. Journey request validation and access design are documented. Optimizer and journey behavior land with their implementing phases |
| 5 | Implement and test the optimizer | Public city data contract from 4 | A pure service checks every candidate, handles edge cases and returns comparison metrics. Built-in Node tests pass |
| 6 | Integrate the circuit planner | 5 | All input modes and accessible results work. Map, timeline and comparisons agree with the API |
| 7 | Persist travel journal progress | 4–6 | A token can reopen a saved journey. Changes persist, filters work and progress derives from actual attraction records |
| 8 | Verify end to end and finalize defense materials | 2–7 | A fresh clone runs, build and tests pass as applicable, and Postman, browser and defense checks are recorded |

Phase 2 starts with a small representative route and its shared components. Run the build and smoke checks after each conversion batch. Verify surviving imports and component interactions before pruning dependencies.

## Phase 1 verification

Verified with Node.js 24.22.3 and npm 11.19.1. Clean package installs, production build, TypeScript checks and server syntax check succeeded. The production output matched the original byte for byte. The browser smoke check matched route headings and behavior across the ten site routes and catch-all, the Fès craft tabs, Collection search and the mobile menu. Third-party requests were blocked during the comparison, so media delivery was outside that check.

Express returned the expected JSON for direct and proxied health requests and unknown routes. The direct request returned the configured CORS origin. These HTTP checks used Node Fetch. Postman was unavailable in the environment. MongoDB connection, seed and optimizer tests belong to later phases. ESLint reproduced the same three errors and seven warnings listed in the baseline audit.
