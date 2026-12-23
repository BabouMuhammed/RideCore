# RideCore Testing Report

## Evidence standard

This report separates test files present in the repository from commands executed during this documentation audit. A test's existence does not prove it passes. Results below are limited to this checkout on 21 December 2026.

## Test tooling and coverage in source

| Area | Tooling | Evidence |
|---|---|---|
| Backend unit/API and integration | Vitest, Supertest, `mongodb-memory-server`, Socket.IO client | `backend/package.json`, `backend/tests/`, `backend/vitest.config.js` |
| Frontend logic/UI | Jest, jest-expo, React Native Testing Library | `frontend/package.json`, `frontend/tests/`, `frontend/jest.config.js` |
| Cross-layer journey checks | Node verification scripts using real adapters against test backend | `frontend/scripts/verify-rider-journey.mjs`, `verify-phase2-contract.mjs`, `verify-admin.mjs` |

The backend test inventory covers authentication/driver behavior, authorization, rides, nearby discovery, OTP, realtime, ride shares and shared realtime, push, payment/rating/admin, request expiry, vehicle matching, deployment configuration and contracts. Frontend tests cover API/session, journey and driver controllers, map service, UI states, notifications, admin decisions/API, secure storage, navigation, and server configuration. These areas are test intentions inferred from filenames and test code; they do not establish comprehensive coverage or production behavior.

## Execution record

During this audit, the first backend run failed before executing tests because the existing local install lacked the declared `web-push` package (17 suites failed to load; zero tests ran). A clean `npm ci` from the committed lockfile completed. A second backend run then remained without output and was stopped before it produced a summary; no backend pass/fail result is claimed. The clean install reported 13 dependency advisories (3 moderate, 5 high, 5 critical); no automatic upgrades were applied. The frontend command `npm test -- --runInBand` completed successfully: 27 suites passed and 252 tests passed.

The project owner reports that RideCore is running and working on their phone. This is owner-reported device evidence; no session recording or screenshot was supplied. A direct HTTP request to the public frontend returned 200. A direct request to `https://ridecore-api.onrender.com/api/health` timed out after 20 seconds. The timeout means the audit could not confirm API health at that moment; it does not negate the owner's phone report. No provider dashboard was inspected.

## Test-case matrix

â€œNot confirmedâ€ means no final observed result was available in this audit. Expected results are test objectives, not fabricated actual results.

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| T-01 | Backend suite, initial run | Run `npm test` from `backend` | Vitest loads suites and executes tests | 17 suites failed to load because installed `web-push` package was missing; zero tests | Failed to start |
| T-02 | Backend suite, after clean install | Run `npm ci`, then `npm test` | Vitest completes and reports outcomes | No output after startup; command stopped before summary | Inconclusive |
| T-03 | Frontend suite | Run `npm test -- --runInBand` from `frontend` | Jest completes and reports outcomes | 27 suites passed; 252 tests passed | Passed |
| T-04 | Authentication | Exercise registration, login, identity and role protection | Valid user receives session; invalid/forbidden requests rejected | Corresponding test files exist; backend suite result inconclusive | Not confirmed |
| T-05 | Ride lifecycle | Create, accept, progress, cancel and complete rides under valid roles | Allowed transitions persist; invalid transitions rejected | Ride tests exist; backend suite result inconclusive | Not confirmed |
| T-06 | Realtime | Verify authenticated ride and public share events | Authorized subscribers receive limited events; unauthorized access denied | Realtime test files exist; backend suite result inconclusive | Not confirmed |
| T-07 | Geospatial matching | Query nearby drivers and enforce eligibility/category/radius | Only eligible in-range drivers/requests are returned | Nearby and vehicle-matching tests exist; backend suite result inconclusive | Not confirmed |
| T-08 | Sharing | Create, join/read, expire/revoke and end a share | Token is scoped, sanitized, and unavailable after termination | Share test files exist; backend suite result inconclusive | Not confirmed |
| T-09 | Frontend journey | Run rider verification script against disposable test backend | Real adapter journey assertions pass | Script exists; not run as part of this audit | Not run |
| T-10 | Production web frontend | Request the published Vercel URL | Frontend responds | HTTP 200 received | Passed (availability only) |
| T-11 | Production API health | Request `/api/health` at the configured Render host | API returns healthy status and database connectivity | Request timed out after 20 seconds | Inconclusive |
| T-12 | Phone application | Owner uses deployed application on their phone | App opens and expected flow works | Owner reports RideCore is running and working on their phone; not independently recorded | Owner-confirmed |

## Recommended evidence before submission

Rerun backend suite in a clean terminal and preserve complete command output with date and Node/npm versions. Run the verification scripts, typecheck and lint and record each result separately. For lecturer evidence, capture dated screenshots from the working phone showing the actual workflows and label them as the deployed app. Do not include credentials or personal data. Native GPS/background behavior should be described only to the extent observed during device use.

