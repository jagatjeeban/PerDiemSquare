# Implementation Progress

## Phase 1: Foundation Slice

### Goals
- Create a thin Node backend so Square sandbox credentials never ship to the React Native app.
- Fetch active Square locations through the backend and render a usable location switcher.
- Persist the selected location on-device with MMKV-backed Zustand state.
- Establish documentation and verification habits for each later phase.

### Completed
- Added a same-repo Express backend with typed env validation and Square Locations API proxying.
- Added a React Native app shell using TanStack Query, Zustand, MMKV, and Zod at API boundaries.
- Replaced the starter screen with loading, empty, error, refresh, and selected-location states.
- Added tracked env examples and ignored real `.env` files.

### Decisions
- Square REST calls stay server-side to protect the sandbox access token and keep the client API stable.
- The backend returns normalized active locations only: `id`, `name`, `timezone`, `address`, and `status`.
- Zod is used for env and network boundary validation instead of broad internal validation.
- Phase 2 should build catalog and category browsing on top of the selected location contract.

### Verification
- Run `yarn typecheck`, `yarn typecheck:server`, `yarn lint`, and `yarn test`.
- Run `yarn server:dev`, then check `GET http://localhost:4000/health`.
- With a populated `server/.env`, check `GET http://localhost:4000/api/locations`.

### Next Steps
- Fetch Square catalog objects through the backend.
- Normalize items, variations, categories, and images into app-facing DTOs.
- Filter visible items by the selected location using Square presence fields.
