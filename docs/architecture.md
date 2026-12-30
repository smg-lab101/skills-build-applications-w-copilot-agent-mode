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

- Presentation tier decision: Keep React routing and view responsibilities in `octofit-tracker/frontend/src/components`, use `octofit-tracker/frontend/src/api/client.ts` for relative `/api` requests, and add one consistent loading, empty, error, and success state pattern across all capability views.
- Logic tier decision: Keep Express routes under `/api/` in `octofit-tracker/backend/src/routes/api.ts` as HTTP adapters and put validation and business behavior in `octofit-tracker/backend/src/services/octofitService.ts`. Convert invalid IDs, missing references, and missing required fields into deliberate 4xx responses rather than cast or server errors.
- Data tier decision: Define required fields and defaults in Mongoose schemas, preserve stable demo records through upserts, and keep MongoDB on port `27017`. The existing seed test passes and should remain idempotent without deleting unrelated application data or losing an existing demo user's previous-team reconciliation.
- Activity tracking approach: Add required schema validation for user, team, type, minutes, points, and occurredAt. In the service, validate IDs and references, compute positive points for the submitted minutes, set `occurredAt`, and return a 201 only for a valid activity.
- Team management approach: Require team `name` and `mascot` and default `members` to an empty array. Validate submitted member IDs when provided, create the team, and expose member IDs consistently in list and create responses.
- Leaderboard approach: Aggregate `Activity.points` by team, join to team names, sort descending by total points, and assign 1-based ranks. Return team names and totals with no authentication or additional presentation behavior.
- Workout suggestions approach: Resolve the user by email, determine an endurance or strength focus from the user's fitness goal or recent activity type, match that focus to workouts, add a reason tied to the goal/activity, and return a 4xx for unknown users.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Currently 4 of 5 tests fail because User, Team, Activity, and Workout schemas do not yet validate their required fields. The existing idempotent seed test passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Currently 4 of 4 tests fail: activity and team creation return `501`, leaderboard returns an empty list, and workout suggestions omit personalized reasons.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Currently 15 of 15 tests fail because the capability components remain implementation-pending placeholders and do not expose loading, empty, error, or API data states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Record as a pass before application changes; rerun after schema and service changes.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Record as a pass before application changes; rerun after API client and capability component changes.
- Implementation order: complete data schemas and seed stability first, then activity/team services, leaderboard aggregation, workout matching, and finally the four presentation views. Run the smallest relevant test command after each tier or capability change before moving on.
