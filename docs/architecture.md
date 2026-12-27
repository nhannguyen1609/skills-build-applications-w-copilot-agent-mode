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

- Presentation tier decision: Implement route-based React views for activities, teams, leaderboard, and workouts; use the shared API client for fetches and keep loading, empty, success, and API-error states accessible in the UI.
- Logic tier decision: Keep Express routes thin and put validation and cross-model behavior in the service layer. Return explicit 4xx responses for invalid input or missing resources and avoid exposing CastError failures as 500 responses.
- Data tier decision: Define Mongoose schemas with required fields and references, then use the seed script to create representative, idempotent data without deleting unrelated records.
- Activity tracking approach: Validate object IDs and confirm referenced users and teams exist before computing positive points and recording the activity with an occurrence timestamp.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, validate member references when supplied, and return teams with their submitted and seeded fields.
- Leaderboard approach: Aggregate activity `points` by team, sort totals highest first, and add one-based ranks to entries containing `teamName` and `totalPoints`.
- Workout suggestions approach: Resolve the user by email; use the user's fitness goal or most recent/relevant activity focus to select matching workout records, then include a concise reason in the response.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Meaning: Mongoose fields, references, defaults, and idempotent seed behavior do not yet satisfy the data contract.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Meaning: Route/service behavior is missing or incorrect for activities, teams, leaderboard aggregation, or workout matching.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Meaning: Presentation rendering or loading, empty, API-failure, and user-specific fetch behavior does not yet satisfy the UI contract.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Meaning: Backend TypeScript compilation or build configuration is failing.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Meaning: Frontend TypeScript compilation or Vite build configuration is failing.
