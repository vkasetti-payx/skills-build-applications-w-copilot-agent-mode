# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep page components responsible for rendering and interaction, and use the shared API client for relative `/api` requests through the Vite proxy. Each data-backed page exposes accessible loading, empty, success, and error states.
- Logic tier decision: Keep `/api/*` routes focused on HTTP input/output and delegate business behavior to explicit service functions. Validate request data and referenced records, returning deliberate 4xx responses instead of leaking cast or validation errors as 500s.
- Data tier decision: Use Mongoose schemas to enforce required fields, valid values, and references. Seed stable demo records with upserts; do not clear collections or overwrite unrelated user data.
- Activity tracking approach: List activities and create one only when the submitted user and team IDs are well-formed and refer to existing records. Persist the submitted user, team, type, and minutes with computed points and an occurrence date.
- Team management approach: List and create teams with their name, mascot, and members. Require a name and return 400 when it is missing; keep member references valid and preserve submitted team details in responses.
- Leaderboard approach: Sum activity points per team and return teams from highest to lowest total with `teamName`, `totalPoints`, and 1-based `rank`.
- Workout suggestions approach: Find the user by email and use their fitness goal or recent activity pattern to select a relevant suggestion. Include a reason for the first suggestion and return a deliberate 4xx, such as 404, when no user matches.

## Test plan

Record the commands you run and what each failure means.

- Data-tier contracts: `npm run test:data --prefix octofit-tracker/backend` — failures indicate missing or incorrect Mongoose fields, validation, or references.
- API contracts: `npm run test:api --prefix octofit-tracker/backend` — failures indicate incorrect HTTP validation/status codes, persistence or response shapes, leaderboard totals/order, or workout suggestion behavior.
- Frontend contracts: `npm test --prefix octofit-tracker/frontend` — failures indicate incorrect API usage or rendering, or missing accessible loading, empty, or error states.
- Backend build: `npm run build --prefix octofit-tracker/backend` — failures indicate TypeScript compile/type errors in the backend.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — failures indicate TypeScript or Vite production-build errors.
- Final regression run: `npm test --prefix octofit-tracker/backend` and `npm test --prefix octofit-tracker/frontend` — run both complete suites after the focused contract tests and builds pass.
