# KL & the Coast · phone trip map

[Open the live map](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/)

The route began with the 39 food shops, sights, stations and stays in Version 3. Anyone with the link can view the stops that are on the map today. Tap **Choose a stop** on a phone or select a name on a larger screen. Directions start from **The Bed Bukit Bintang**. For GPS, choose **My current location** and allow location access. A granted position stays in page memory and is passed to Google Maps to draw directions. Each visitor can also choose another trip stop or enter an address. Use **Directions in Google Maps** for navigation.

The map needs a data connection. The [current Version 4 itinerary](../plans/Version_4_Klang_and_Kuala_Lumpur_2026-12-06.md) lists the selected stops for 18–21 December. The [historical Version 3 PDF](../plans/Version_3/Malaysia_Trip_Version_3.pdf) covers the earlier Port Dickson route.

## Change a stop from your phone

1. Open [Manage stops](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/?manage=1). If prompted, select **Sign in with ChatGPT**. The trip owner and friends the owner has allowed can add a place.
2. To add a place, select **Add**. Enter the stop name and its Google Maps search or street address, including the branch and city. Choose the trip day and type, add an optional visit time or note, then tap **Save stop**.
3. As the owner, select **Remove**, pick the active stop, tap **Remove stop…** and confirm with **Confirm removal** to take a place off the shared map.
4. As the owner, select **Restore**, choose the removed stop and tap **Restore stop** to bring it back. A previously shared link can then open the restored stop.

Once the site confirms success, the change is stored in the hosted trip database and friends can refresh the map to see it. A phone change does not require a laptop, GitHub access or a new site deployment.

## Let a friend add places

1. As the owner, open **Manage stops → Friends**. Enter the exact email your friend uses to sign in to ChatGPT and tap **Allow friend**.
2. Tap **Copy link** and send the [Manage stops link](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/?manage=1) in your group chat. They sign in with their own account, enter a place and tap **Save stop**. If they already have the editor open, they can refresh it.
3. To withdraw access, return to **Friends** and tap **Revoke** beside their email. The places they already added stay on the map.

Only the owner can see or change the friend list, remove stops or restore them. Anyone with the map link can still view places and get directions without signing in.

## Find the latest list or recover an older stop

| Where to look | What it contains |
|---|---|
| [Live stop list](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/api/stops) | Currently visible stops and their revision. Check this first when planning. The site's `/stops.json` address also serves the active stop list for older clients. |
| [Private snapshot](snapshots/current-stops.json) | The visible list at the last successful archive run. Use the file’s **History** on GitHub to find earlier snapshots. A day with several edits can have changes between two snapshots. |
| [Original Version 3 stops](dist/stops.json) | The original 39 names, branch-specific map searches, visit windows and notes. This seed remains available when the live list changes. |

The private [Archive live trip stops workflow](../.github/workflows/archive-trip-stops.yml) is scheduled daily at **00:17 Malaysia time** (16:17 UTC). It also runs when its workflow or snapshot script changes on `main`. To take a snapshot after an important change, open **Actions → Archive live trip stops → Run workflow** in this private repository and select `main`. A successful run creates a commit only if the revision or visible content changed. View the run in **Actions** to see whether a check succeeded or failed. The workflow reads the public map and never writes to the hosted trip database.

For an accidentally removed place, use **Restore** on the live map. If a record ever needs reconstruction, find its name, map query, day and notes in a private snapshot and re-enter it through **Add**. Re-entering creates a new stop ID. GitHub snapshots capture the visible stops, including a valid empty list. They do not contain the owner's list of removed stops or visitors' GPS positions.

While signed in, the owner can also open the [hosted history export](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/api/editor/export). It includes the original list, current and removed stops, and the recorded add, remove and restore events. If `nextAfter` contains a number, append `?after=` and that number to the export address to read the next page of events.

## Maintain the website source

The source files below mirror the Version 4 phone map. The [itinerary](worker/itinerary.mjs) applies the selected route and its exact place pins to the original 39-stop seed. The [live stop feed](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/api/stops) includes changes made through the stop editor. Use the current hosted Sites project when deploying changes.

- The [site entry](dist/index.html), [interface](dist/trip.js), [route links](dist/routes.js), [styles](dist/map.css) and [icon](dist/compass.svg) belong to the browser interface.
- The [server entry](worker/index.mjs) serves the public stops and checks each editing request. The project uses a hosted D1 database bound as `DB`. Friend permissions live in that database. The daily GitHub snapshot contains the shared stops. The [database migrations](drizzle/) and [hosting manifest](.openai/hosting.json) accompany the [build script](scripts/build.mjs). The registered owner account is configured privately in hosting.
- To build the site from its private source, open the `website/` directory and run `npm ci`, then `npm run build`. Publish the site project when changing its code. Use HTTPS or localhost for browser GPS. Each deployment should keep the hosted database and its existing stop history.

[Google Maps navigation URLs](https://developers.google.com/maps/documentation/urls/get-started) · [Browser geolocation permissions](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition)
