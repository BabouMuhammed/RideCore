# RideCore: Technical Documentation and Project Report

**Final-Year Computer Science Project**  
**Project:** RideCore — Ride-Hailing and Transportation Management Application  
**Repository:** [BabouMuhammed/RideCore](https://github.com/BabouMuhammed/RideCore)  
**Reported live URL:** [ridecore-frontend.vercel.app](https://ridecore-frontend.vercel.app)  
**Audit date:** 21 December 2026

> **Evidence note.** This report documents the checked-out repository and available runtime evidence. The project owner confirmed that RideCore is running and working on their phone. During this audit, the public frontend returned HTTP 200, while a direct API health request timed out; this timeout does not contradict the owner's successful phone use, since the service may be idle or the route may be unavailable to the audit network. No application or API code/configuration was changed for this report. The detailed feature inventory in [`docs/FUNCTIONALITY_AUDIT.md`](../FUNCTIONALITY_AUDIT.md) is part of the evidence base.

## Table of Contents

1. [Introduction](#chapter-one-introduction)
2. [System Analysis and Requirements](#chapter-two-system-analysis-and-requirements)
3. [System Architecture and Design](#chapter-three-system-architecture-and-design)
4. [Technologies and Development Tools](#chapter-four-technologies-and-development-tools)
5. [System Implementation](#chapter-five-system-implementation)
6. [Application User Guide](#chapter-six-application-user-guide)
7. [Testing and Evaluation](#chapter-seven-testing-and-evaluation)
8. [Deployment and GitHub Repository](#chapter-eight-deployment-and-github-repository)
9. [Challenges, Limitations and Future Improvements](#chapter-nine-challenges-limitations-and-future-improvements)
10. [Conclusion](#chapter-ten-conclusion)

## List of Figures

1. System context and component architecture (Chapter 3)
2. RideCore model relationship diagram (Chapter 3)
3. Authentication sequence (Chapter 3)
4. Ride request sequence (Chapter 3)
5. Passenger/driver workflow (Chapter 3)

## List of Tables

1. Roles and responsibilities
2. Functional requirements
3. Non-functional requirements
4. Technology inventory
5. Model inventory
6. Test-case matrix

## Abbreviations and terminology

| Term | Meaning |
|---|---|
| API | Application Programming Interface |
| CORS | Cross-Origin Resource Sharing |
| DTO | Data Transfer Object |
| Expo | React Native application and build platform |
| GeoJSON | JSON representation for geographic data |
| JWT | JSON Web Token |
| OTP | One-Time Password |
| REST | Representational State Transfer |
| SPA | Single-Page Application |
| Web Push | Browser push notification protocol/service integration |
| GMD | Gambian dalasi |
| Replica set | MongoDB deployment topology supporting replication and transactions |

## Chapter One: Introduction

### 1.1 Background

Urban transport booking can require a passenger to find a driver through informal calls, physical negotiation, or intermediary coordination. These methods may provide limited visibility into driver availability, trip status, fare expectations, and the identity of the assigned vehicle. A software platform can centralize account management, request creation, driver matching, trip progression and status communication.

RideCore is a ride-hailing application implemented as a cross-platform client and an API-backed service. Its source supports rider and driver accounts, driver/vehicle approval, ride requests, geospatial discovery, lifecycle management, realtime updates, limited public ride sharing, and administrative endpoints. The repository describes an academic project for The Gambia; newly calculated fares use GMD.

### 1.2 Problem statement

When transportation requests are coordinated manually, passengers and drivers may lack a common record of request details and status. Drivers may not have a structured way to receive nearby eligible requests, while passengers may have limited means to monitor assignment and trip progression. RideCore addresses this software coordination problem by providing shared digital workflows. It does not, by itself, establish commercial fleet coverage, guaranteed driver availability, verified real-world identity, or payment settlement.

### 1.3 Aim and objectives

**Aim:** Design and implement a digital platform through which passengers can request transport and eligible drivers can manage assigned rides.

**Objectives:**

1. Provide rider and driver registration and authentication.
2. Capture driver and vehicle information and support administrative approval.
3. Allow riders to set pickup and destination information and request a ride.
4. Match requests to eligible nearby drivers using location and vehicle rules.
5. Represent the ride as a controlled lifecycle with role-checked actions.
6. Communicate ride state and selected location updates through REST and realtime channels.
7. Provide fare, rating, payment-record, notification and temporary share-link capabilities where implemented.
8. Provide development and deployment configuration for web and native clients.

These objectives describe implemented code areas, not proof that all objectives are currently usable in the public deployment.

### 1.4 Scope

The scope evidenced in source includes account roles, driver onboarding and verification, vehicle records, ride estimates and requests, driver availability and location, ride state transitions, ride history/detail, simulated payment records, ratings, push subscriptions, temporary public ride links, and protected admin APIs. The frontend includes rider and driver experiences and demo mode. The system does not include an integrated payment gateway, real SMS provider, emergency dispatch, chat, masked calling, or established continuous background GPS tracking. A complete admin app was not found.

### 1.5 Significance and intended users

The project demonstrates an end-to-end application architecture spanning mobile/web UI, API contracts, persistence, authorization, geospatial matching and realtime state delivery. Intended users are passengers requesting trips, drivers receiving and completing trips, and trusted administrators reviewing drivers, vehicles and accounts. The implementation is an academic MVP and should not be described as a commercially operated transportation network without deployment and operational evidence.

### 1.6 Proposed solution overview

The client communicates with an Express API over HTTP and with Socket.IO for selected realtime events. The API authenticates users, applies role and input checks, calls domain services, and persists data with Mongoose in MongoDB. Mapping uses MapLibre with OpenStreetMap tiles; Nominatim and OSRM provide place search and route information. Deployment configuration targets Vercel for the web export and Render for the API.

## Chapter Two: System Analysis and Requirements

### 2.1 Existing process and limitations

Manual booking can involve unstructured request details, uncertain availability, repeated calls, and weak visibility into trip progress. These are general process limitations motivating the application, not findings from a measured field study. RideCore supplies a structured digital request and status record, but its utility still depends on connectivity, active eligible drivers, correct location inputs, external map services and available backend infrastructure.

### 2.2 Functional requirements

| ID | Requirement | Source evidence |
|---|---|---|
| FR-01 | Register and authenticate rider/driver accounts | `backend/src/services/auth.js`, `frontend/src/features/auth/` |
| FR-02 | Retrieve current authenticated identity and enforce account state | `backend/src/middleware/auth.js`, `/auth/me` |
| FR-03 | Submit driver profile and vehicle information for separate approval | `backend/src/services/drivers.js`, `admin.js` |
| FR-04 | Manage driver location and online/offline availability | Driver service and frontend driver controller/provider |
| FR-05 | Estimate and create a ride with pickup, destination and vehicle type | Ride routes/services and journey UI |
| FR-06 | Find eligible nearby drivers and manage requests | Nearby/ride services and driver request screen |
| FR-07 | Accept and progress assigned rides through lifecycle states | `/rides/:id/*` routes and ride service |
| FR-08 | Cancel rides according to role/state policy | Ride cancellation route/service |
| FR-09 | Read ride history/detail; create payment records and ratings | Ride, payment and rating routes/services |
| FR-10 | Subscribe to private realtime events and web push | `backend/src/realtime/`, push service/routes |
| FR-11 | Create/revoke and read a temporary sanitized public ride share | `ride-shares` routes/services/realtime |
| FR-12 | Review administrative overview, lists, verification and active state | `/admin` route group; admin frontend is incomplete |

### 2.3 Non-functional requirements

| ID | Quality | Implementation evidence / qualification |
|---|---|---|
| NFR-01 | Security | JWT, bcrypt, role authorization, Zod validation, Helmet, CORS, rate limits; operational security still depends on deployment configuration |
| NFR-02 | Reliability | MongoDB transactions and startup health checks; transaction support requires replica-set deployment |
| NFR-03 | Responsiveness | Socket.IO notifications plus REST reconciliation; no benchmark evidence was captured |
| NFR-04 | Cross-platform access | Expo/React Native and React Native Web; device/browser compatibility needs deployment testing |
| NFR-05 | Privacy | Public share snapshots use an allow-listed payload and revocable/expiring capability; recipients can retain already viewed data |
| NFR-06 | Maintainability | Modular routes, controllers, services and models; no schema migration framework found |
| NFR-07 | Configuration safety | Environment variables validated and secrets excluded from docs; provider values were not inspected |

### 2.4 User roles and responsibilities

| Role | Responsibilities |
|---|---|
| Rider | Manage own session, provide trip locations, request/cancel rides, review trip status, rate and use eligible share functionality |
| Driver | Submit onboarding details, manage availability/location, review and accept eligible requests, progress assigned trips |
| Administrator | Review driver/vehicle verification and account status through protected API operations; accounts are provisioned outside public registration |
| Public share recipient | View limited ride snapshot/status/location using a valid share capability; cannot mutate a ride |

### 2.5 Use cases

```mermaid
flowchart LR
  Rider((Rider)) --> A[Register / sign in]
  Rider --> B[Set pickup and destination]
  Rider --> C[Estimate and request ride]
  Rider --> D[View ride state / cancel]
  Rider --> E[Rate / payment record]
  Rider --> F[Create or revoke share link]
  Driver((Driver)) --> A
  Driver --> G[Submit profile and vehicle]
  Driver --> H[Set location and availability]
  Driver --> I[Review and accept requests]
  Driver --> J[Advance ride lifecycle]
  Admin((Administrator)) --> K[Review drivers and vehicles]
  Admin --> L[Manage account active state]
  Recipient((Share recipient)) --> M[View restricted shared trip]
```

This diagram represents source-level use cases. Driver verification requires an administrator; the frontend does not contain a complete admin journey.

## Chapter Three: System Architecture and Design

### 3.1 Overall architecture

The system uses a three-tier client/API/data arrangement with external mapping services and a push delivery service. See [`ARCHITECTURE.md`](ARCHITECTURE.md) for the larger architecture, entity relationship, authentication and ride sequence diagrams.

### 3.2 Frontend architecture

The frontend is an Expo application using React Native and TypeScript. `frontend/App.tsx` composes the app. Application/session providers and navigation modules route users into auth, rider, driver and admin navigator definitions. Feature modules group screens and controllers for journeys, drivers, account, activity, sharing and admin. API services centralize HTTP, session, map, push and realtime adapters. Web-specific modules use `.web.tsx`/`.web.ts` where browser behavior differs. MapLibre is used through native and web renderers.

### 3.3 Backend architecture

The backend is a single Node.js service using Express 5 and Socket.IO. Routes declare endpoint structure; Zod schemas and middleware validate requests and authorize roles. Controllers adapt HTTP to domain services. Services implement authentication, identity, driver eligibility, ride lifecycle, matching, pricing, payments, ratings, push, and sharing. Mongoose models persist records. This separation keeps business rules out of most route handlers while retaining a deployable modular monolith.

### 3.4 Database architecture and relationships

MongoDB stores `User`, `DriverProfile`, `Vehicle`, `Ride`, `Payment`, `Rating`, `PhoneOtp`, `RideShare`, `PushSubscription` and `AppSetting` model data. References associate a driver profile and vehicle with user identity, rides with rider/driver, and payment/rating/share records with rides. Geospatial indexes support nearby queries. Index definitions live alongside schemas. The repository does not include a versioned migration framework; schema changes should be managed with explicit compatibility and data-backfill plans.

### 3.5 Client/server communication and API design

REST uses JSON under `/api`; protected endpoints require a bearer JWT. Responses use success/data or success/error forms. The route group includes auth, drivers, rides, public shared rides, push and admin. Socket.IO carries authenticated participant events; public sharing uses a separate namespace and capability authorization. The frontend obtains a base API URL from Expo public configuration, not a hard-coded secret.

### 3.6 Authentication and authorization

Registration permits rider and driver types, while admin creation uses a trusted CLI. The password is bcrypt-hashed. Login returns a signed JWT; protected requests validate it and reload account state. Role middleware limits access to rider, driver and admin routes. Driver profile and vehicle approvals are separate from account authentication. OTP exists, but the configured production blueprint selects mock OTP delivery.

### 3.7 Ride lifecycle and data movement

The core ride state path is `requested → accepted → driver_arriving → driver_arrived → in_progress → completed`, with cancellation supported under service policy. A rider sends trip inputs; validation and pricing run on the server; the ride is persisted; eligible drivers discover and accept it; the assigned driver sends state/location updates; the rider receives state through REST and realtime channels. Authorization and service checks bind actions to the correct role and ride. New GMD fares use the pricing logic in `backend/src/services/pricing.js` and configuration in `backend/src/config/pricing.js`.

### 3.8 Passenger and driver interaction

```mermaid
sequenceDiagram
  actor Rider
  participant Client as RideCore client
  participant API as RideCore API
  participant Driver as Driver client
  Rider->>Client: Enter pickup and destination
  Client->>API: Request estimate then create ride
  API-->>Client: Fare and requested ride
  Driver->>API: Fetch eligible requests
  Driver->>API: Accept selected request
  API-->>Client: Assignment/status event
  Driver->>API: Arriving, arrived, start and complete
  API-->>Client: Updated trip state/location
```

## Chapter Four: Technologies and Development Tools

| Technology | What it is and use in RideCore | Contribution |
|---|---|---|
| JavaScript ES modules | Backend language and Node module format | Implements API, services and realtime server |
| TypeScript | Frontend language for typed app and service contracts | Helps express navigation, controller and API data shapes |
| Node.js | JavaScript runtime; backend and tooling | Hosts API and scripts |
| Express 5 | HTTP server framework | Routing, middleware and API composition |
| React 19 / React Native 0.88 | Component UI and cross-platform native UI runtime | Shared application and screen model |
| Expo 58 | React Native development/build tooling | Web/native export, device APIs and app configuration |
| React Navigation | Native stack and tab navigation | Separates authentication and role workflows |
| MongoDB / Mongoose 9 | Document database and ODM | Persists accounts, rides and related records; supports indexes and transactions |
| Zod 4 | Schema validation | Validates environment values and request payloads |
| bcryptjs / jsonwebtoken | Password hashing and signed tokens | Protects credentials and authenticates API calls |
| Socket.IO 4 | Bidirectional realtime transport | Ride events, driver updates and public share stream |
| MapLibre / OpenStreetMap | Map rendering and map data | Displays map tiles and ride geography |
| Nominatim / OSRM | Geocoding and routing services | Place search/reverse lookup and route geometry/estimates; public service dependency |
| Web Push | Browser push protocol via `web-push` | Sends supported notifications to subscriptions |
| Vitest / Supertest | Backend test runner and HTTP test client | API and service tests |
| Jest / React Native Testing Library | Frontend test runner and UI testing utilities | Tests frontend adapters, controllers and rendered states |
| Git / GitHub | Version control and repository hosting | Source history and collaboration |
| Vercel | Configured web hosting target | Serves Expo web export from `dist` per `frontend/vercel.json` |
| Render | Configured backend hosting target | Runs API per `render.yaml` |

`package.json` and lockfiles contain exact version ranges. No evidence was found in the inspected project of a paid map provider, real SMS gateway, or card/payment gateway.

## Chapter Five: System Implementation

### 5.1 Initialization and organization

The repository separates `backend/` and `frontend/`, each with its own package manifest and lockfile. The backend is structured into config, routes, schemas, controllers, middleware, services, models, realtime and tests. The frontend groups app/navigation, shared components, services and feature modules. Existing documentation and verification scripts are under `docs/` and each package's docs/scripts.

### 5.2 Backend and database

`backend/src/server.js` and `http-server.js` construct the configured server; `backend/src/app.js` builds Express middleware and mounts routes. `backend/src/config/env.js` validates required settings and `config/db.js` connects Mongoose. Model definitions are under `backend/src/models/`. Multi-document transactional workflows require a replica set. Indexes are model-defined and initialized during startup.

### 5.3 APIs, validation and identity

`backend/src/routes/index.js` defines public/protected route groups. `backend/src/routes/schemas.js` holds Zod input contracts. `middleware/auth.js` checks JWT identity and role; `middleware/validate.js` applies body/query/ID checks. `controllers/index.js` delegates to domain services. The auth service handles registration/login and password verification. Admin provisioning is intentionally separate from registration through `backend/scripts/create-admin.js`.

### 5.4 Passenger and driver experiences

Passenger screens under `frontend/src/features/home/`, `journey/`, `activity/`, `account/` and `map/` support destination selection, pickup selection, estimates, ride state, trip history and account interaction. Driver screens and state under `frontend/src/features/driver/` support onboarding, request management, availability, location, trip progression and rating flows. Client API adapters in `frontend/src/services/` connect those workflows to the backend.

### 5.5 Ride booking and matching

The client submits a ride request through the journey API; server routes validate the ride input and call ride/pricing services. Nearby discovery is implemented in `backend/src/services/nearby.js`, with driver state and eligibility in `drivers.js` and ride assignment/lifecycle logic in `rides.js`. Vehicle category compatibility and configurable search radius are part of matching. Fare calculations are server-side and new fares use GMD.

### 5.6 Maps and location

`frontend/src/features/map/` contains map renderers, address selection and style. `frontend/src/services/geo.ts` integrates map/geocoding/routing configuration. The project uses MapLibre and OpenStreetMap tiles, Nominatim for search/reverse geocoding and OSRM for route geometry/distance/time. Driver location uses Expo location on supported clients and can be manually set in supported workflows. Source evidence supports foreground/ride-specific updating; do not claim continuous background location tracking.

### 5.7 Realtime, sharing and notifications

Socket.IO server and event modules live under `backend/src/realtime/`; the frontend connection is `frontend/src/services/realtime.ts`. Private ride rooms are authenticated and participant-scoped. Share modules create hashed expiring capability links and emit a restricted public DTO through a distinct namespace. Push uses `backend/src/services/push.js` and `/api/push` subscriptions. Delivery success in a real provider environment was not verified.

### 5.8 Error handling, validation and security

Input schemas and role checks defend route boundaries. The app uses Helmet, explicit CORS, request-size limits and rate limits. Central error utilities avoid leaking internal errors in normal API responses; public share failures are deliberately generic. Password hashing and signed JWTs protect identity. OTP delivery is mocked in deployment configuration. Payment records simulate payment state and do not transfer funds. Security controls need a deployment audit and real operational evidence before a production-readiness claim.

### 5.9 Deployment implementation

`frontend/vercel.json` specifies web export, `dist` output and SPA rewrites. `render.yaml` specifies a Node API service, health endpoint, runtime and environment slots. `frontend/app.config.ts` and `frontend/eas.json` cover Expo app/build setup. Environment values are divided between public `EXPO_PUBLIC_*` client configuration and private backend secrets. Provider dashboard configuration and actual deployed revision were not verified.

## Chapter Six: Application User Guide

The source-grounded workflow is documented in [`USER_GUIDE.md`](USER_GUIDE.md), including account access, passenger booking, driver onboarding and ride progression, trip sharing, admin limitations, troubleshooting and screenshot evidence needs. The owner reports that the app works on their phone; the detailed UI screens and each workflow were not independently recorded during this audit. No fictional screenshots are included.

## Chapter Seven: Testing and Evaluation

### 7.1 Test approach

Backend test files use Vitest, Supertest and a disposable MongoDB memory server/replica set; Socket.IO tests use the client library. Frontend tests use Jest and React Native Testing Library. Verification scripts exercise frontend/backend contracts and rider/admin flows. Test names and source establish intended coverage, not passing status.

### 7.2 Results

The frontend suite completed with 27 passing suites and 252 passing tests. The backend's first run could not load because local dependencies lacked `web-push`; after `npm ci`, a second run remained without output and was stopped before a result. No backend pass is claimed. The clean install reported 13 dependency advisories. The owner reports successful operation on a phone; this is owner-reported device evidence, not a test captured by this audit. The public frontend returned HTTP 200, and the API health request timed out. The case matrix with IDs, scenarios, expected/actual results and statuses is in [`TESTING_REPORT.md`](TESTING_REPORT.md).

### 7.3 Evaluation

The implementation has automated tests organized around core backend and frontend domains. Evaluation remains incomplete without captured suite output and deployed/device evidence. Before formal submission, rerun the suites and verification scripts, record environment versions and test counts, and capture dated screenshots or recordings of the actual deployment/test device.

## Chapter Eight: Deployment and GitHub Repository

The repository remote is `https://github.com/BabouMuhammed/RideCore.git`; the checked-out branch is `master`. Recent commits in the local history include fare rounding, simulated driver route movement, post-trip availability, push alerts, vehicle matching, web worker serving and ride-sharing UI updates. Git history is a development trace, not proof of academic authorship or deployed content.

The intended deployment is Vercel for the frontend export and Render for the backend service. Backend needs private `MONGODB_URI`, `JWT_SECRET` and matching `CORS_ORIGIN` values; frontend requires a public API URL and optional share URL. The local installation commands and Windows setup are in [`DEVELOPER_GUIDE.md`](DEVELOPER_GUIDE.md). The local audit did not inspect provider credentials/settings, build logs, current deployed commit, or live health. No deployment or push was performed for this documentation task.

## Chapter Nine: Challenges, Limitations and Future Improvements

### 9.1 Source-identifiable limitations

- OTP is configured for mock delivery; no SMS integration was identified.
- Payment records are simulated; no payment gateway or ledger was identified.
- Location evidence supports foreground/app-driven updates, not verified background tracking.
- Public mapping services introduce coverage, quota and availability dependencies.
- Backend transaction support requires replica-set MongoDB.
- Admin APIs exist, but a complete admin application journey is missing.
- Realtime/rate-limit coordination and other process-local behavior require review before horizontal multi-instance scaling.
- No versioned migration framework was found.
- Deployment freshness, live behavior and current automated test results were not verified in this audit.

### 9.2 Future improvements (proposed, not implemented claims)

1. Integrate a production OTP provider, delivery monitoring and abuse controls.
2. Integrate a compliant payment provider and auditable ledger/refund workflows.
3. Build an admin UI for driver/vehicle review and account actions.
4. Add explicit location freshness, background tracking policy and operational consent controls.
5. Add durable realtime coordination, shared rate limiting and observability for multi-instance deployment.
6. Introduce migration/backfill procedures and database backup/restore testing.
7. Add accessibility, load, security and end-to-end tests on supported devices and browsers.
8. Evaluate commercial map/geocoding/routing alternatives or self-host public-service dependencies.
9. Add production monitoring, alerting, incident response and service-level targets.

These proposals need separate requirements and implementation work; they are not current RideCore capabilities.

## Chapter Ten: Conclusion

RideCore is a cross-platform ride-hailing MVP with a React Native/Expo client, an Express/Mongoose API, MongoDB persistence, role-based workflows, geospatial driver matching, ride lifecycle controls and realtime communication. Its implementation also includes driver/vehicle approval endpoints, payment and rating records, web push integration and temporary sanitized ride-sharing links. The architecture addresses the coordination problem by giving riders and drivers a common digital request and trip state model.

The codebase demonstrates client/server integration, schema validation, authentication, authorization, geospatial and realtime design, deployment configuration and automated test suites. The present audit does not establish successful execution of the suites or current live deployment behavior. Completing those evidence gaps and clearly treating mock OTP, simulated payments, admin UI gaps and location boundaries will make the final academic account more defensible. A natural next stage is to verify the deployment, capture real test results and then prioritize operational integrations and scalability work.

## References

Project documentation and implementation evidence:

1. RideCore source repository, [GitHub](https://github.com/BabouMuhammed/RideCore).
2. `backend/docs/api.md`, `backend/README.md`, `backend/docs/final-backend-audit.md`.
3. `docs/FUNCTIONALITY_AUDIT.md`, `docs/DEPLOYMENT.md`.
4. `frontend/README.md`, `frontend/docs/DEVICE_CHECKLIST.md`.

Technology references:

5. [Node.js documentation](https://nodejs.org/docs/latest/api/).
6. [Express documentation](https://expressjs.com/).
7. [MongoDB documentation](https://www.mongodb.com/docs/) and [Mongoose documentation](https://mongoosejs.com/docs/).
8. [Expo documentation](https://docs.expo.dev/) and [React Native documentation](https://reactnative.dev/docs/getting-started).
9. [Socket.IO documentation](https://socket.io/docs/v4/).
10. [MapLibre documentation](https://maplibre.org/) and [OpenStreetMap](https://www.openstreetmap.org/).
11. [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) and [OSRM documentation](https://project-osrm.org/docs/v5.24.0/api/).
12. [Vercel documentation](https://vercel.com/docs) and [Render documentation](https://render.com/docs).
