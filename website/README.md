# KL & the Coast · phone trip map

[Open the live map](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/)

The public map covers 39 food shops, sights, stations and stays in the Version 3 report. Tap **Choose a stop** on a phone or select a name from the list on a larger screen. The browser asks for location permission. A saved browser choice may apply on later visits. A granted position stays in page memory and is passed to Google Maps to draw directions. Each visitor supplies their own starting point. An address or another itinerary stop also works. Use **Directions in Google Maps** for navigation.

The map needs a data connection. The [private PDF](../plans/Version_3/Malaysia_Trip_Version_3.pdf) can be downloaded before the trip.

## Edit the site

- [Stop directory](dist/stops.json) includes the names, branch-specific Google Maps queries, dates, planned visit windows and guidance. Keep existing IDs so shared stop links continue to work.
- [Site entry](dist/index.html), [interface](dist/trip.js), [route links](dist/routes.js), [styles](dist/map.css) and [icon](dist/compass.svg).
- The Sites project identity and static directory are in [the hosting manifest](.openai/hosting.json). Serve `dist/` over HTTPS or localhost to use GPS. Publish website files from this directory after updates. The live deployment and this GitHub source copy are separate, so changes saved here need a site deployment.

[Google Maps navigation URLs](https://developers.google.com/maps/documentation/urls/get-started) · [Browser geolocation permissions](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition)
