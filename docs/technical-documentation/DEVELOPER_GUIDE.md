# RideCore Developer Guide

## Repository layout

```text
backend/    Express API, Mongoose models, services, realtime, tests
frontend/   Expo React Native/Web client, feature modules, tests and scripts
docs/       Existing project audits, deployment guidance and implementation notes
render.yaml Render Blueprint for the API
```

The frontend is React Native/Expo with TypeScript and React Navigation. The backend is JavaScript ES modules on Node.js, Express 5, MongoDB/Mongoose and Socket.IO. Package manifests and lockfiles are authoritative for dependency versions.

## Prerequisites

- Git
- Node.js compatible with both package manifests (backend `>=20`; frontend currently requests `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0`; use Node 24 as existing backend guidance recommends)
- npm
- MongoDB Atlas or a local MongoDB replica set; transactions require replica-set support
- For native builds: Android Studio/SDK and Java toolchain; Expo development build for MapLibre native rendering

## Clone and install (Windows PowerShell)

```powershell
git clone https://github.com/BabouMuhammed/RideCore.git
Set-Location RideCore
Set-Location backend
npm ci
Set-Location ..\frontend
npm ci
```

The postinstall script copies a MapLibre web worker. Keep the generated files and dependencies out of version control as configured by ignore rules.

## Backend configuration and run

Create `backend/.env` from `backend/.env.example` only if no private local file already exists. Configure the following placeholders locally; never commit secrets:

```dotenv
MONGODB_URI=<private MongoDB replica-set URI>
JWT_SECRET=<random secret of at least 32 characters>
PORT=5050
NODE_ENV=development
CORS_ORIGIN=http://localhost:8081
```

Other feature settings and defaults are validated in `backend/src/config/features.js`. Keep database credentials and JWT keys out of logs and documentation. In PowerShell:

```powershell
Set-Location ..\backend
npm run dev
```

The health endpoint is `GET http://localhost:5050/api/health`. Startup requires the database connection and index initialization to succeed. Do not run seed/admin commands against production unintentionally. `npm run seed:dev` refuses production but writes to the configured database; inspect the target first. Admin provisioning is `npm run admin:create` and requires trusted private process environment values.

## Frontend configuration and run

Copy `frontend/.env.example` to `frontend/.env` if needed and set:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:5050/api
EXPO_PUBLIC_SHARE_WEB_URL=http://localhost:8081
EXPO_PUBLIC_DEMO_MODE=false
```

For Android emulator, the host is commonly `http://10.0.2.2:5050/api`; a physical device needs a reachable LAN host. Use HTTPS for public release endpoints. Do not use browser localStorage authentication as production-grade web credential storage; the native client uses SecureStore.

In another PowerShell window:

```powershell
Set-Location frontend
npm start -- --web --port 8081
```

Native commands are `npm run android` / `npm run ios`, subject to local toolchain availability. Expo Go cannot provide the native MapLibre map; use the configured development build.

## Main workflows and contracts

Backend route definitions are in `backend/src/routes/index.js`; schemas are in `backend/src/routes/schemas.js`. Business logic is in services rather than controllers. Frontend API adapters live in `frontend/src/services/`; state/workflow controllers are under `frontend/src/features/`. REST requests use JSON and bearer JWT for protected routes. Socket.IO uses authenticated private connections and a distinct token-gated public sharing namespace. Refer to `backend/docs/api.md` for detailed contracts.

## Deployment configuration

`render.yaml` defines the API service root at `backend`, production Node runtime, health check `/api/health`, and secret environment slots. `frontend/vercel.json` defines `expo export --platform web`, `dist` output and SPA rewrites. `frontend/app.config.ts` and `frontend/eas.json` configure Expo native/web build behavior. These files document intended configuration; this audit did not verify current provider dashboards, deployment logs, environment values, or live runtime health. Production values must be entered in provider secret settings, not committed.

## Repository workflow

The checkout has a `master` branch and an `origin` remote; recent history shows feature/fix commits. Follow the existing branch/review conventions, keep generated output and `.env` files untracked, and do not put credentials in commits. This documentation audit did not push or deploy changes.

## Useful scripts

Backend: `npm test`, `npm start`, `npm run format:check`, `npm run seed:dev`, `npm run admin:create`.

Frontend: `npm test`, `npm run typecheck`, `npm run lint`, `npm run verify:backend-contract`, `npm run verify:rider`, `npm run verify:admin`, `npm run export:web`.

Use the actual results in `TESTING_REPORT.md` as the audit record; commands listed here are instructions, not claims that every check passed.
