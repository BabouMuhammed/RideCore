# RideCore Architecture

## Evidence and scope

This document describes the checked-out source tree and configuration. The web site at `https://ridecore-frontend.vercel.app` was not accessible through the available browser inspection tool during this audit; source deployment settings do not prove a particular deployment is current or healthy. See [FUNCTIONALITY_AUDIT.md](../FUNCTIONALITY_AUDIT.md) for a broader feature-by-feature audit and caveats.

## System context

```mermaid
flowchart LR
  Rider[Rider / browser or mobile client]
  Driver[Driver / browser or mobile client]
  Admin[Administrator / API client]
  App[Expo React Native + React Native Web client]
  API[Express 5 REST API]
  Socket[Socket.IO private and public-share namespaces]
  DB[(MongoDB via Mongoose)]
  OSM[OpenStreetMap tiles]
  Geo[Nominatim geocoder]
  Route[OSRM routing]
  Push[Web Push service]
  Rider --> App
  Driver --> App
  App -->|HTTPS JSON, bearer JWT| API
  App <-->|authenticated events| Socket
  API --> DB
  Socket --> DB
  App --> OSM
  App --> Geo
  App --> Route
  API --> Push
  Admin --> API
```

The backend is a modular monolith. Express and Socket.IO share the server process; Mongoose persists domain data in MongoDB. The frontend targets Android, iOS and web through Expo and React Native Web, with platform-specific map implementations. OpenStreetMap services are called by the client and are external dependencies.

## Component responsibilities

| Component | Responsibility | Main source locations |
|---|---|---|
| Expo application shell | Runtime bootstrap, provider composition, error boundary, update checks | `frontend/App.tsx`, `frontend/src/application/` |
| Navigation | Authentication, rider, driver and admin navigation trees | `frontend/src/navigation/` |
| Feature controllers/providers | Session, rider journey, driver state, admin state | `frontend/src/features/session/`, `journey/`, `driver/`, `admin/` |
| API adapters | HTTP contracts, token attachment, server configuration, Socket.IO | `frontend/src/services/` |
| Express API | Routes, validation, role checks, controllers, service orchestration | `backend/src/app.js`, `routes/`, `controllers/`, `middleware/`, `services/` |
| Persistence | Schemas, indexes, references and geospatial data | `backend/src/models/`, `backend/src/config/db.js` |
| Realtime | Private participant ride rooms and token-authorized public shares | `backend/src/realtime/` |

## Backend request flow

An HTTP request enters `backend/src/app.js`, where Helmet, CORS, JSON size limits, request logging (outside tests), and a global API rate limit are configured. `backend/src/routes/index.js` mounts routes. Validation middleware applies Zod schemas; authentication verifies a signed JWT and reloads the user, while authorization checks roles. Thin controllers call domain services, which enforce workflow rules and persist through Mongoose. `backend/src/utils/errors.js` maps failures to API responses. `/api/health` reports database connection state.

The backend requires Node.js 20 or newer per its package manifest; repository setup guidance recommends Node 24. Transactions are used for multi-record workflows and require a MongoDB replica set. Production blueprint configuration targets Render, Node 22 and Frankfurt; the client deployment configuration targets Vercel static web export.

## Data model

The model registry in `backend/src/models/index.js` includes ten collections/models. References shown below are based on schema fields; this is not a claim of relational foreign-key enforcement.

```mermaid
erDiagram
  USER ||--o| DRIVER_PROFILE : has
  DRIVER_PROFILE ||--o| VEHICLE : owns
  USER ||--o{ RIDE : requests
  USER o|--o{ RIDE : assigned_driver
  RIDE ||--o| PAYMENT : records
  RIDE ||--o{ RATING : receives
  USER ||--o{ RATING : authors
  USER ||--o{ PHONE_OTP : verifies
  USER ||--o{ PUSH_SUBSCRIPTION : subscribes
  RIDE ||--o| RIDE_SHARE : shares
  APP_SETTING {
    string key
    mixed value
  }
```

`User` is the account and role identity. `DriverProfile` stores driver onboarding, approval, availability and location; `Vehicle` stores vehicle and separate verification data. `Ride` stores rider/driver references, pickup/destination, lifecycle and fare. `Payment` and `Rating` are associated ride records. `PhoneOtp`, `RideShare`, and `PushSubscription` support verification, capability links, and push delivery. `AppSetting` stores application settings. Exact fields and indexes are defined in the respective model files. No versioned migration framework was found.

## Authentication and authorization

```mermaid
sequenceDiagram
  participant C as Client
  participant A as Express API
  participant U as User store
  C->>A: POST /api/auth/login (credentials)
  A->>U: Find account and verify bcrypt hash
  U-->>A: Account state and role
  A-->>C: Signed JWT and user data
  C->>A: Protected request + Bearer JWT
  A->>U: Verify token and reload active account
  A-->>C: Authorized response or 401/403
```

Public registration accepts rider or driver account types; it cannot create admins. Passwords are hashed with bcryptjs. The API issues signed JWTs; backend documentation specifies a two-hour lifetime. Admin accounts are provisioned through a trusted CLI. Driver and vehicle approval are separate admin actions. Phone verification exists but uses mock delivery in configured deployment setup; a production SMS provider was not identified.

## Ride lifecycle and realtime

```mermaid
stateDiagram-v2
  [*] --> requested
  requested --> accepted: eligible driver accepts
  accepted --> driver_arriving
  driver_arriving --> driver_arrived
  driver_arrived --> in_progress: driver starts
  in_progress --> completed: driver completes
  requested --> cancelled
  accepted --> cancelled
  driver_arriving --> cancelled
  driver_arrived --> cancelled
  in_progress --> cancelled
```

Riders create rides after a fare estimate. Nearby eligible drivers are found using geospatial queries and eligibility checks. Drivers fetch requests and can accept only eligible work; service-level checks protect assignment and concurrent acceptance. The assigned driver advances the lifecycle. Cancellation and payment/rating routes apply role and workflow rules. The exact allowed transition and cancellation policy is implemented in `backend/src/services/rides.js` and route/controller logic.

Private Socket.IO connections authenticate with a JWT and receive events only for authorized ride participation. Location updates and ride changes are reconciled with REST state. A separate `/shared-rides` namespace uses a random bearer token, validates it on subscription, and emits a deliberately restricted snapshot/status/location payload. It does not grant private API access. Share tokens are hashed at rest and can expire, be revoked, or end with a ride. Push notifications are a separate Web Push capability.

```mermaid
sequenceDiagram
  participant R as Rider app
  participant API as REST API
  participant DB as MongoDB
  participant D as Driver app
  participant S as Socket.IO
  R->>API: POST /api/rides (JWT, pickup, destination, vehicle type)
  API->>DB: Validate and create requested ride
  API-->>R: Ride and fare
  D->>API: GET /api/drivers/ride-requests (JWT)
  D->>API: PATCH /api/rides/:id/accept
  API->>DB: Check eligibility and assign driver
  API-->>D: Accepted ride
  S-->>R: Authorized ride status/location events
  D->>API: PATCH lifecycle action(s)
  API->>DB: Persist transition
  API-->>R: Updated state via REST/realtime
```

## API surface

Routes are mounted under `/api`. Principal groups include `/auth` (registration, login, current identity, OTP), `/drivers` (nearby, profile, vehicle, location, availability, requests), `/rides` (estimate, create/list/detail, accept/progress/cancel, payment, ratings and share management), `/shared-rides/:token` (public sanitized snapshot), `/push` (subscription management), and `/admin` (overview and paginated account/driver/ride/payment management and verification). Full request/response contracts are in `backend/docs/api.md` and `backend/src/routes/schemas.js`.

## Failure and security controls

Observed controls include Zod input validation, JWT role checks, bcrypt password hashes, Helmet, explicit CORS origins, bounded JSON bodies, global and authentication-specific rate limits, safe public-share DTOs, and generic share-token failure responses. Environment parsing validates required secrets without printing values. Remaining operational boundaries include mocked OTP delivery, process-local realtime/rate-limit coordination, no payment gateway, and no demonstrated background GPS service. Refer to the audit for further limitations and verification gaps.
