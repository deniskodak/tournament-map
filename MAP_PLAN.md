# Smart Player Map Plan

## Goal
Build a smart map that shows players on a map with support for:
- viewing player locations
- filtering by team, status, or region
- optional real-time updates
- cluster markers for dense areas

## Recommended Map Option
For this project, the best starting point is:
- OpenStreetMap + Leaflet

Why this is a good fit:
- free and open source
- easy to integrate with Next.js
- good for showing markers and clusters
- no heavy licensing cost for a prototype or MVP

## Map APIs and Providers

### 1) OpenStreetMap + Leaflet (recommended for MVP)
Best for: low-cost, simple, flexible map display.

What it provides:
- map tiles
- marker rendering
- popup support
- clustering support
- geocoding via Nominatim

Useful APIs:
- Tile layer: https://tile.openstreetmap.org/{z}/{x}/{y}.png
- Geocoding: https://nominatim.openstreetmap.org/search?format=json&q=...
- Data querying: Overpass API

### 2) Mapbox
Best for: polished map styling and advanced map features.

What it provides:
- vector tiles
- geocoding
- directions
- custom map styles

Good if you want a more premium-looking map.

### 3) Google Maps
Best for: enterprise apps and very mature location features.

What it provides:
- Maps JavaScript API
- Places API
- Geocoding API

Downside: billing and API keys are required.

## Suggested Tech Stack
- Next.js
- React
- Leaflet
- react-leaflet
- Optional: leaflet.markercluster
- Optional: Zustand or React Query for state

## Proposed Architecture
1. Frontend
   - render the map in a page or component
   - display player markers
   - show popups with player info

2. Backend/API
   - create an endpoint that returns player positions
   - each player should have: id, name, lat, lng, status, team

3. Data flow
   - backend provides player coordinates
   - frontend renders them on the map
   - optional real-time updates can be pushed via WebSocket or polling

## MVP Scope
Phase 1:
- show a map with player markers
- basic popup details on click
- filter by team or status

Phase 2:
- cluster markers when many players are near each other
- search by player name or region

Phase 3:
- live updates
- heat map or density view
- admin controls for adding/removing players

## Recommended First Step
Start with OpenStreetMap + Leaflet and build the MVP quickly.

If later the product needs a more polished UI, we can switch to Mapbox.

## Next Action
Implement a simple test page that:
- loads a map
- shows one sample player marker
- confirms the map is working end-to-end
