# Asia Flight Deals: browser extension

![Asia Flight Deals](store/promo-marquee-1400x560.png)

Cheap flights in Asia, one click away. Click the icon to see **today's cheapest flights in Asia** or the **cheapest flights from your city**, in six languages and ten currencies.

Made by [Asia Flights](https://cheapasiaflights.com/?utm_source=github&utm_medium=chrome-extension).

| Today's deals | From your city, dark | Thai and baht |
| --- | --- | --- |
| ![](store/screenshot-1.png) | ![](store/screenshot-2.png) | ![](store/screenshot-3.png) |

## Features

- Today's best deals across Asia, or the cheapest flights from one of nearly 60 cities.
- A ↓ on the icon when the cheapest flight from your city drops below the last one you saw (checked every three hours).
- English, Spanish, Thai, Vietnamese, Indonesian, Malay; USD, EUR, GBP, AUD, SGD, THB, VND, IDR, MYR, PHP.
- Light and dark, following your system.
- Only two permissions, `storage` and `alarms`. No access to the pages you visit, no analytics, no personal data.

## Install from source

1. Download or clone this repository.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `extension` folder.

It is plain Manifest V3 with no build step and no dependencies, so it also loads in Edge, Brave, Opera and other Chromium browsers.

## How it works

The popup reads `https://cheapasiaflights.com/api/widget/deals.json?lang=en&from=BKK&currency=usd` and the city list from `/api/widget/cities.json`, the same public data as the [Asia Flight Deals WordPress plugin](https://github.com/AsiaFlights/asia-flight-deals). Deals are cached for 30 minutes in extension storage.

- `extension/`: the extension as published.
- `store/`: Chrome Web Store images and listing text.
- `tools/preview.html`: the popup in a normal tab with `chrome.*` replaced by `localStorage`, for development. Serve this folder (`python3 -m http.server`) and open `/tools/preview.html`.

Privacy policy: https://cheapasiaflights.com/privacy/#chrome-extension

## Licence

MIT. © 2026 Asia Flights.
