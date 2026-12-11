# Repository audit

Historical Phase 1 baseline. For the current working implementation, see the [code audit](AUDIT-ACTUEL.md) and [presentation PDF](GUIDE-TECHNIQUE.pdf).

Baseline: `main` at `0b46a16` (Refactor: Use ParallaxBackground component). The fresh checkout was clean, and `main` was the only advertised remote branch. The baseline has 100 tracked files. No official course guide was identified in the checkout, its document history, or the accessible project files. The migration brief governs this phase.

## Current architecture and features

The repository is a single Vite SPA. `index.html` mounts `src/main.tsx`, which loads global CSS and renders `App.tsx`. BrowserRouter selects a page and FadeTransition wraps route changes. App also initializes a QueryClient, a tooltip provider, and two notification renderers. There is no Express server, database-driven UI, or seed script.

| Route and file | Current feature and data |
| --- | --- |
| `/` · `Index.tsx` | Animated hero, four city cards, themes, local testimonial array and carousel |
| `/fes` · `Fes.tsx` | Heritage introduction, craft tabs and inline editorial content |
| `/meknes` · `Meknes.tsx` | Heritage tabs, inline tourism charts, drag-and-drop monument activity |
| `/rabat` · `Rabat.tsx` | Cinema and heritage tabs, local charts, calligraphy animation controlled by a timer |
| `/marrakech` · `Marrakech.tsx` | Local tourism/experience charts, sensory tabs, color picker and simulated audio controls |
| `/arts` · `Arts.tsx` | Craft techniques and history, local chart, cross-city links |
| `/music` · `Music.tsx` | Traditions, instruments, festivals and local charts |
| `/cinema` · `Cinema.tsx` | Industry timeline, films, directors, filming locations and local charts |
| `/circuit` · `Circuit.tsx` | Preset route and animation, four city records with coordinates, monthly visitor data and suggested itineraries |
| `/collection` · `Collection.tsx` | Search and city/category filters, collectible cards, mock progress and charts |
| `/about` · `About.tsx` | Mission, project, team and partner sections, local chart data |
| Catch-all · `NotFound.tsx` | Client-side 404 with a home link |

## Source and configuration

- Preserve `Navbar`, `Footer`, `CityCard`, the visual roles of `Hero` and `AnimatedHero`, and the layout roles of `InteractiveSection`, `AnimatedImageCard`, `OptimizedImage`, `ParallaxBackground`, `FadeTransition` and `AnimationHelper`. Simplify their overlapping state, timers, DOM observation and Tailwind class handling incrementally.
- The four city pages repeat navigation, intro panels, media, themed sections and cross-city links. Extract genuinely shared structure into CityDetails in Phase 2 while keeping city-specific interactions separate. Collection repeats the collectible card in four tab panels.
- All source modules use TS/TSX in the baseline. TypeScript features include prop interfaces, typed refs/state and events, `React.FC`, generic forwardRef wrappers, the entry point's non-null assertion, generated Supabase utility types and Vite ambient declarations. The three TS configs set the `@` alias and compiler scope. Tailwind's config uses `satisfies Config`. Vite uses SWC, the same alias, port 8080 and a development-only Lovable tagger. ESLint uses TypeScript, React Hooks and Fast Refresh rules.
- `index.css` and the Tailwind config define the Moroccan palette, background pattern, gradients, CSS transitions and Inter, Playfair Display and Amiri via Google Fonts. `public/` holds a favicon, robots file and SVG fallback. Most photos and four video embeds are external. The HTML entry references Lovable social metadata and a third-party script.
- Unreachable from the entry point: 38 UI modules (including the large sidebar, form and command modules), `use-mobile.tsx`, `App.css`, and both Supabase files. `vite-env.d.ts` is outside the runtime graph by design. The reachable UI modules are avatar, badge, button, card, carousel, chart, sonner, tabs, toast, toaster and tooltip. The toast hook is reachable only through the toaster, and no page triggers it. No feature consumes React Query hooks.

## Dependencies

| Group | Role and migration plan |
| --- | --- |
| React, React DOM, React Router DOM, Vite | Keep for rendering, routing and builds |
| Tailwind, PostCSS, Autoprefixer | Keep for responsive styling and the existing theme |
| Lucide React | Keep where icons support navigation and interaction |
| Radix Avatar, Slot, Tabs, Toast, Tooltip | Reachable through wrappers or providers. Preserve behavior before replacing used primitives. Other Radix wrappers are outside the entry graph |
| Recharts, Embla | Used by charts and the homepage carousel. Remove unsourced charts after content review. Keep carousel behavior during any replacement |
| class-variance-authority, clsx, tailwind-merge, tailwindcss-animate | Support variant classes and animation. Remove only as their uses are replaced |
| Supabase JS | Used only by the generated client module. Remove in Phase 2 |
| React Query, Sonner, next-themes | Provider-only or toast rendering. Remove unused providers in Phase 2 |
| Hook Form, resolvers, Zod, cmdk, date-fns, input-otp, react-day-picker, react-resizable-panels, vaul | Absent from the entry graph directly or confined to inactive UI. Remove after checking remaining imports |
| TypeScript, type packages, TypeScript ESLint, SWC plugin, lovable-tagger | Development toolchain. Retain compiler-related tooling until JSX conversion and replace Lovable tooling in Phase 2 |
| npm and Bun lockfiles | npm already installs from package-lock. Keep Bun through this compatibility pass, then remove it during cleanup |

## Supabase and data migration

`src/integrations/supabase/client.ts` constructs a client with generated public project settings and configures browser session storage through localStorage. Nothing in the current route graph imports it. `types.ts` declares no public tables, views, functions, enums or composites. `supabase/config.toml` identifies the project. There is no committed SQL migration and no live remote database was queried. No current screen depends on a Supabase query or authentication.

- Seed city slugs, descriptions, colors, highlights and approximate center coordinates from `Circuit.tsx`. Reconcile the homepage and city pages for titles and suitable images.
- Review the 14 collectible records in `Collection.tsx` as attraction candidates. Preserve reviewed names, categories, descriptions and images. Resolve city labels to stable slugs before seeding references. Leave missing costs and visit durations unset unless verified or clearly identified as estimates.
- Start saved journeys with empty visit progress. The current screen uses 14 marked card records and a separate aggregate with 42 total items, so neither dataset is evidence of user activity.
- Keep editorial text, art and culture sections at the frontend until there is a functional reason to query them. Prototype visitor counts, chart values and testimonials lack provenance in the repository. Review their labeling or removal before the final demo.

## Existing issues and risks

- Footer links to `/contact`, `/privacy`, `/terms` and `/cookies` reach the 404 page. Several social links are placeholders and the navbar's Français and Explorer buttons have no handlers.
- Circuit labels and fills use CSS variables that are absent from the theme, and some Circuit, Collection and Marrakech colors are generated by string interpolation. Tailwind's source scanner cannot reliably discover those classes. FadeTransition interpolates its duration class with the same limitation.
- Marrakech audio buttons toggle icon state and log a message. They do not play audio. Rabat's interval lacks an unmount cleanup path.
- Photo identity and availability, remote fonts, embeds, and unsupported chart claims need review before a dependable defense demo. Some images carry conflicting descriptions across pages.
- The original production build succeeded under Node 24.22.3 and npm 11.19.1, with an outdated Browserslist notice and a roughly 1 MB main JavaScript chunk. The original TypeScript check passed. ESLint reported three existing errors in `ui/command.tsx`, `ui/textarea.tsx` and `tailwind.config.ts`, plus seven Fast Refresh warnings.

## Migration order

1. Relocate the existing frontend as a unit, preserve its lockfile, and run a separate Express health endpoint. Check the build and browser routes against the baseline.
2. Convert reachable pages and shared components to JavaScript in groups, then prune inactive components and dependencies. Preserve route URLs, typography, palette, responsive behavior and verified cultural content.
3. Add the Mongoose connection, schemas, idempotent seed, and public read API. Keep the optimizer a pure JavaScript service, then build the planner and a token-protected journal in their own phases.
