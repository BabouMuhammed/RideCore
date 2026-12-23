# RideCore Driver and Vehicle Identification Feature Report

## Purpose

This report describes the rider-facing driver and vehicle identification feature and the driver photo onboarding work added to RideCore. The feature responds to lecturer feedback that riders should be able to recognize the person and vehicle assigned to their trip, while protecting that information before assignment.

## User experience

Drivers provide a genuine profile photo in the driver onboarding or Drive screen. They can choose and crop a photo, preview it, save it, and replace it later. The app accepts JPEG, PNG, or WebP images up to 5 MB. Approval of the driver profile and vehicle remains an administrator workflow. A driver must have an approved driver profile, an approved vehicle, a location, and a saved photo before they can go online or accept rides.

Before a driver is assigned, the rider does not receive the driver's name or photo. After assignment, the rider's trip panel displays the driver's full name, photo, rating when ratings exist, and the verified vehicle's make, model, colour, and registration plate. If the driver has no ratings, the panel identifies them as a new driver instead of displaying a false score. The current trip location continues to update through RideCore's authenticated API and Socket.IO flow; the map presents the moving driver as a vehicle marker. Arrival and completed trip states continue to use their own status text.

The rider display is available in the app's existing trip panel and does not alter RideCore's MapLibre map architecture. Drivers without a saved photo are kept offline and are excluded from nearby-driver discovery.

## Implementation

### Backend and storage

Driver image bytes are stored in MongoDB GridFS in the `driverPhotos` bucket. The driver profile stores only a private GridFS file reference. The service checks file size and verifies the actual JPEG, PNG, or WebP signature against the declared media type. Replacing a photo removes the previous GridFS file after the new upload succeeds.

The authenticated endpoints are:

| Endpoint | Purpose and access |
| --- | --- |
| `PUT /api/drivers/photo` | Driver uploads or replaces their own raw image bytes. |
| `GET /api/drivers/me/photo` | Driver reads their own photo. |
| `GET /api/rides/:id/driver-photo` | The rider assigned to that ride reads its driver's photo. |

Ride detail returns identification data only to the assigned rider. Existing participant authorization remains in place. Image responses use private, non-caching headers and `X-Content-Type-Options: nosniff`. The public share snapshot was kept on its explicit safe DTO and receives no image or added identity fields.

Driver availability and nearby discovery now enforce photo presence alongside the existing profile and vehicle approval rules. The development seed no longer makes its driver online automatically and does not invent a photo; a real driver must upload one through the app.

### Frontend

The frontend uses Expo Image Picker for selecting and cropping a photo. The upload uses the app's existing authenticated API fetcher and sends binary data rather than a base64 string. The existing MapLibre implementation and live location transport remain in use. Rider profile images are fetched with the rider's authenticated session. On web, the app makes this request with `fetch` and displays the response through a temporary blob URL because React Native Web's `Image` loader does not forward authentication headers. Native image loading continues to send the bearer header directly.

## Privacy and validation

- A driver can change only their own photo.
- A rider can fetch a photo only for a ride assigned to that rider and with a driver assigned.
- Driver name/photo are omitted before assignment; a photo URL is not made public through the share flow.
- The backend enforces file size, media type, and matching binary signature.
- Photo availability is required for driver eligibility, so old or seeded accounts without an uploaded photo cannot go online until their owner adds one.
- No external image-hosting service or image-provider secret is required; the configured MongoDB connection is used.

## Tests and verification

Automated tests cover photo upload and replacement, invalid type/signature and size rejection, driver eligibility, assignment privacy, rider-only retrieval, ride lifecycle, and exclusion from public share data. Frontend tests cover the upload API contract and parsing of driver and vehicle identification data. Existing suites also exercise onboarding and ride flows with test-only image fixtures.

The backend full suite passed: 18 test files and 318 tests. The frontend full suite passed: 28 test suites and 258 tests. TypeScript (`tsc --noEmit`) and ESLint passed. Expo web production export completed and generated the `dist` output. A live two-account phone check requires the target app build and backend environment; it is not inferred from automated tests.

## Deployment and manual acceptance steps

The backend and web feature were pushed to `master`; the Render API health endpoint returned HTTP 200 with its database connected, and the protected driver-photo route is present. The public Vercel app returned HTTP 200 and its served bundle contains the new driver photo UI and rider photo endpoint. A follow-up browser fix fetches the protected photo with the rider's bearer token before showing it. The Android development build finished on EAS and must be installed on the phone before using the native photo picker.

For manual acceptance, use one driver account and one rider account:

1. As the driver, open onboarding or the Drive screen, choose and save a real photo, complete profile and vehicle approval, set a location, then go online.
2. As the rider, request a ride and confirm that no driver identity appears while it is waiting for assignment.
3. Have the driver accept. Confirm the rider sees the correct driver photo, full name, rating or new-driver label, and verified vehicle make, model, colour, and plate.
4. Move the driver's location and confirm that the vehicle map marker follows live updates and the trip state still advances correctly.
5. As a different rider or an unauthenticated user, try the ride photo endpoint and confirm the image is not returned.
6. Replace the driver's photo and confirm subsequent authorized reads show the replacement.

## Final readiness verdict

**PARTIALLY READY** — the backend and web app are deployed, the browser image-loading fix is included, and the Android development build is ready to install. Two-account phone acceptance remains to be performed after installation.

### Verification record

| Check | Result |
| --- | --- |
| Backend complete test suite | PASS — 18 files, 318 tests |
| Frontend complete test suite | PASS — 28 suites, 258 tests |
| Frontend photo-focused regression tests | PASS — 7 tests after the browser image-loading fix |
| Frontend TypeScript check | PASS — `npm run typecheck` |
| Frontend lint | PASS — `npm run lint` |
| Web production export | PASS — `npm run export:web` |
| Render API deployment | PASS — health check connected; protected photo route present |
| Vercel web deployment | PASS — HTTP 200; served bundle includes photo feature |
| Android development build | PASS — [EAS build](https://expo.dev/accounts/baboumaha/projects/ridecore-rider/builds/d28483d0-2c23-408c-a647-65b7558c6d3e) |
| Live two-account phone acceptance | Not run; requires deployed build and accounts |
