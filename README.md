# Townfolio

A mobile-friendly Ontario tourism brochure directory. Visitors can search by town, region, or interest, explore a town guide, and follow direct links to featured local businesses. The installable web app also caches its app shell and sample catalogue for offline browsing after the first visit.

## Run locally

Serve this directory over HTTP (service workers and the brochure catalogue require a local web server), then open the displayed address on a phone or computer:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. To try it on a phone on the same network, use the computer's local IP address instead of `localhost`.

## Brochure catalogue

`brochures.json` is the current demo catalogue. Each brochure has a town, region, description, topics, and a list of linked businesses. Replace the sample records with reviewed brochure content and verified business URLs before publishing; the included brochure descriptions and associations are illustrative and are not official brochure listings.

The app is static and needs no build step or package installation. A production catalogue can later be served from a database/API without changing the responsive browse experience.
