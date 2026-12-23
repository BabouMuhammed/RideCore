# RideCore User Guide

## Welcome

This guide explains how a passenger or driver can move through the RideCore app. The project owner has confirmed that RideCore runs on their phone. Button names below are taken from the application screens in the project source. Some screens or labels can vary slightly between the web and phone versions.

## 1. Open RideCore and sign in

1. Open RideCore on your phone or go to [ridecore-frontend.vercel.app](https://ridecore-frontend.vercel.app).
2. On the welcome screen, tap **Get started** to create an account, or tap **Sign in** if you already have one.
3. To register, choose the **Ride** option if you want to book trips, or the driver option if you want to accept trips.
4. Enter your first name, last name, email, phone number and password, then tap **Create account**.
5. After registration, tap **Continue to sign in**. Enter your email or phone number and password, then tap **Sign in**.

Your account opens the passenger or driver area according to the account type selected at registration. Administrator accounts are provided separately and cannot be created through public registration.

## 2. Passenger: understand the main navigation

The passenger app has four bottom tabs:

- **Home** — start a booking, pick a popular destination, see recent destinations and view the map.
- **Services** — view the ride services and booking choices available in the app.
- **Activity** — review recent rides and open a trip record.
- **Account** — view account details, phone-verification status and sign out.

From **Home**, the **Where to?** card starts a booking. The location row near your greeting lets you set or change the pickup point. Popular destinations and recent destinations can also be selected from Home.

## 3. Passenger: book a ride

### Step 1: choose the pickup point

1. On **Home**, tap the pickup location row (for example, **Set pickup location** or **Current location**) or tap **Where to?** to begin.
2. If asked to set the pickup, allow location access to use your current position. You can also search for a pickup or choose a point on the map.
3. For a map pin, move the map until the pin is at the correct place. Add a **Place name for the driver (optional)** if a nearby landmark will make the pickup easier to find.
4. Tap **Pick me up here** to confirm the pickup point.

### Step 2: choose the destination

1. In the destination picker, enter a place or landmark in the **Destination** field, or choose a point on the map.
2. Select the correct search result when results appear. Check the place name and map position.
3. For a map pin, move the map to the destination and tap **Go here**. You may enter an optional place name for the driver.
4. Confirm that both **Pickup** and **Destination** are correct. Use **Edit** or tap an address to change it.

### Step 3: review ride choices and fare

1. Tap **Choose a ride**.
2. Review the available vehicle options, such as **Economy**, **Comfort** or **XL**. Each option shows an estimated fare and trip information where available.
3. Select the ride type that suits your trip and party size.
4. Review the pickup, destination, estimated distance, estimated duration and fare before continuing.
5. Tap **Continue** to review the request, or tap **Change trip** to edit the locations.

### Step 4: confirm the request

1. Check the trip summary, estimated fare and payment option shown on the confirmation screen.
2. Tap **Confirm ride** to send the request to eligible drivers.
3. Keep RideCore open while it searches. You can see the request status in the trip panel. A driver must be online, approved and eligible for the selected ride type to accept.

The fare shown by the server is an estimate/record for the app. RideCore does not connect to a real card processor; payment records are simulated.

## 4. Passenger: follow, share or cancel a ride

### Follow the ride

After a driver accepts, use the active trip view to check the ride status, driver and vehicle information when available, and map/location updates. RideCore updates status through the app and server. Keep the app connected for the latest information.

### Share a trip link

1. In the active trip view, tap **Share my ride**.
2. Tap **Create tracking link**.
3. Choose **Send tracking link** to use your phone's sharing options, or **Copy tracking link** where shown.
4. To stop access, return to the sharing panel and tap **Stop sharing this ride**.

A share link is temporary and anyone who has it may view the limited shared trip details until it expires, is revoked, or the ride ends. Do not post it publicly.

### Cancel a ride

1. In the active trip panel, tap **Cancel ride**.
2. Select a reason and optionally enter an explanation.
3. Tap **Continue** and review the prompt.
4. Tap **Confirm cancellation** to cancel, or **Keep my ride** to return to the trip.

Cancellation availability depends on the current ride state. If you cancel, you can return to Home and request another ride.

## 5. Passenger: finish a trip and view activity

When the trip is completed, open the trip/payment summary. The app can record a simulated payment and submit a rating/comment. Follow the on-screen prompts if you want to complete these steps. To view previous rides later, tap **Activity**, choose a ride and inspect its pickup, destination and status. Use **Refresh history** if the list needs reloading.

## 6. Driver: complete setup

1. Register a driver account and sign in.
2. Open the driver **Drive** tab. On the onboarding screen, enter your **Licence number** and save it.
3. Enter vehicle make, model, year, colour, plate number, passenger seats and ride type. Tap **Save vehicle**.
4. Wait for an administrator to review the driving licence and vehicle. They are approved separately; the app shows their approval status. You cannot receive ride requests until the required approvals are complete.
5. If details are rejected, update them and submit again. Editing licence or vehicle details can send the item for approval again.

## 7. Driver: go online and accept a request

1. Open the **Drive** tab and set your location. Allow location permission or use the map to set a position if offered.
2. When the location is set and your profile and vehicle are approved, tap **Go online**.
3. Keep RideCore open. The screen says **You’re online** and displays nearby requests when available.
4. Review each request's pickup, destination, fare, distance and expiry time.
5. Tap **Accept ride** on the request you want. Once accepted, the active trip appears in the driver screen.

If no request appears, check that the app is online, your location is set, and your driver and vehicle approvals are current. RideCore may have no eligible requests nearby at that time.

## 8. Driver: manage an accepted trip

1. Follow the status shown in the **Drive** tab and use **Directions** to open directions to the pickup or drop-off.
2. Use the next action button shown by RideCore to move the trip through the prompted stages: arriving at pickup, arrived, started/in progress, then completed.
3. Keep the app open while handling an active trip so status and location updates can be sent.
4. At completion, review the displayed fare and collect payment according to the arrangement with the rider. RideCore's payment record is simulated.
5. Submit a rider rating if prompted, or tap **Skip and close**. To stop receiving requests while available, tap **Go offline**.

If you need to cancel an accepted request, use **Cancel ride** and follow the on-screen prompts. A ride already in progress may have different cancellation rules.

## 9. Driver: view trip history and account

Use the **Trips** tab to review previous driver trips. Use the **Account** tab to view account information, phone-verification status and sign out. The app includes optional phone verification; a verification prompt may be shown according to server configuration.

## 10. Demo mode and administrator access

The project has a demo mode for exploring sample journeys. Demo rides are simulated and should not be treated as real bookings or real tracking links. The administrator API supports account and driver/vehicle review, but administrator functions are not a complete public-facing app workflow; contact the RideCore administrator if you need administrative access.

## 11. Common issues

| What you see | What to try |
|---|---|
| Current location is unavailable | Allow location access in phone settings, retry, or choose a pickup point on the map. |
| No drivers or requests are shown | Keep the app open and check again; a driver must be online, approved and within matching rules. |
| A place is missing from search | Try a shorter place name, a nearby landmark, or select the point directly on the map. |
| A driver cannot go online | Confirm location is set and both driver and vehicle approval are complete. |
| Status does not update | Check the phone's internet connection, reopen the active trip, or use the available refresh action. |
| Sign-in fails | Check the email/phone and password, then try again. Contact the account administrator if access remains unavailable. |

## App navigation at a glance

```text
Passenger: Home → pickup → destination → Choose a ride → Continue → Confirm ride
           Active trip → follow / share / cancel → completed trip → Activity

Driver:    Drive → licence + vehicle approval → set location → Go online
           Accept ride → follow prompted trip stages → complete → Trips
```
