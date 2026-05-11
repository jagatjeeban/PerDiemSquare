# Per Diem Square

React Native CLI take-home for browsing a Square sandbox menu across multiple locations. Square API calls go through a local Node backend so the mobile app never receives a Square access token.

## Stack

- React Native `0.85`
- TypeScript
- TanStack Query for server state
- Zustand for client state
- react-native-mmkv for persisted local storage
- Zod for env and API boundary validation
- Express backend proxy for Square sandbox APIs

## Setup

Use the Node version from `.nvmrc`.

```sh
yarn install
```

Create client env:

```sh
cp .env.example .env
```

Create backend env:

```sh
cp server/.env.example server/.env
```

Fill `server/.env` with a Square sandbox access token. Keep `SQUARE_BASE_URL` pointed at `https://connect.squareupsandbox.com`.

## Run Locally

Start the backend:

```sh
yarn server:dev
```

Start Metro:

```sh
yarn start
```

Run the app:

```sh
yarn ios
```

```sh
yarn android
```

For Android emulator networking, set `API_BASE_URL=http://10.0.2.2:4000` in `.env`.

## Square Sandbox Setup

1. Create a Square developer sandbox application.
2. Copy the sandbox access token into `server/.env`.
3. Seed at least two sandbox locations.
4. Later catalog phases should seed 3-4 categories and 6-10 items, including at least one item limited to a single location.

## Architecture Notes

- The backend owns Square authentication and response normalization.
- The client calls only the local backend URL from `.env`.
- Phase 1 returns active locations only, normalized to the fields the UI needs.
- Persisted location selection is client state, so it lives in Zustand and MMKV.
- Remote locations are server state, so TanStack Query owns loading, retry, refresh, and error behavior.

## Scripts

```sh
yarn server:dev
yarn typecheck
yarn typecheck:server
yarn lint
yarn test
```

## Progress

Implementation notes are tracked in [docs/implementation-progress.md](docs/implementation-progress.md).

## Next With Another Week

- Add catalog item/category fetching and location-aware item filtering.
- Add time-of-day and day-of-week availability from Square menu/category availability data.
- Add item detail screens with modifiers and formatted Square money values.
- Add offline-friendly catalog caching once the catalog contract is stable.
