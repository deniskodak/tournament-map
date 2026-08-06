# Smart Runner Map Architecture Plan

## 1. Product Goal
Build a smart map that displays runners on a map with:
- runner names and labels
- status indicators
- optional filtering by team, region, or activity state
- a foundation for future real-time updates

## 2. Recommended Technical Stack

### Frontend
- Next.js 14+ with App Router
- React
- TypeScript
- Leaflet + react-leaflet for map rendering
- Tailwind CSS for UI

### Backend / API
- Next.js API routes for initial version
- Optional later: NestJS, Express, or FastAPI depending on scale

### Data Layer
- PostgreSQL or SQLite for MVP
- Prisma ORM for database access

### Optional Enhancements
- WebSocket or polling for live updates
- Redis for caching or pub/sub
- Map clustering for dense runner groups

## 3. Core Architecture

### A. Presentation Layer
Responsible for:
- rendering the interactive map
- displaying runner markers and popups
- handling filters and selection state

Example responsibilities:
- Map page
- Runner marker component
- Filter sidebar
- Runner detail drawer

### B. Application Layer
Responsible for:
- fetching runner data
- transforming it into map-friendly format
- applying filter logic
- preparing data for UI components

### C. Data Layer
Responsible for:
- storing runner records
- storing location snapshots
- exposing APIs for read/write operations

### D. Integration Layer
Responsible for:
- connecting the map UI to the API
- supporting geocoding or reverse geocoding if needed
- adding future real-time update support

## 4. Domain Model

### Runner
Each runner should have:
- id
- name
- teamId (optional)
- status (active, paused, completed, offline)
- currentLatitude
- currentLongitude
- lastUpdatedAt
- displayColor (optional)

### Team (optional)
- id
- name
- color

### LocationSnapshot (optional for history)
- id
- runnerId
- latitude
- longitude
- recordedAt

## 5. API Design

### GET /api/runners
Returns all visible runners with minimal fields:
- id
- name
- latitude
- longitude
- status
- teamName

### GET /api/runners/[id]
Returns detailed runner profile.

### POST /api/runners
Creates or updates a runner record.

### POST /api/runners/location
Updates a runner’s current location.

### GET /api/teams
Returns team metadata for filtering.

## 6. Suggested Flow

### Phase 1 – Foundation
1. Create a basic Next.js page with a full-screen map.
2. Render one sample runner marker.
3. Create a simple API returning runner JSON.
4. Connect the map to the API.

### Phase 2 – Core Runner Experience
1. Add multiple runner markers.
2. Display names in popups or labels.
3. Add filtering by status and team.
4. Add a detail panel when a marker is selected.

### Phase 3 – Data Reliability
1. Add database persistence.
2. Introduce runner update endpoints.
3. Store location history for future analytics.

### Phase 4 – UX Enhancements
1. Add clustering for dense marker areas.
2. Add search and zoom controls.
3. Improve marker styling and status coloring.

### Phase 5 – Real-Time Features
1. Add polling or WebSocket updates.
2. Refresh markers automatically.
3. Add live “last seen” information.

## 7. Implementation Steps

### Step 1: Project Setup
- Confirm the Next.js app is working.
- Install Leaflet and react-leaflet.
- Create a basic map page.

### Step 2: Create Map UI
- Add a map container.
- Add a sample marker layer.
- Add a basic popup with runner info.

### Step 3: Create Data Model
- Create Prisma schema for runners and teams.
- Run migrations.

### Step 4: Create API Endpoints
- Create endpoint to list runners.
- Create endpoint to update runner position.

### Step 5: Connect UI to API
- Fetch runner data from the API.
- Render markers dynamically.
- Add loading and error states.

### Step 6: Add Filtering and Interaction
- Filter by status and team.
- Open a detail panel on marker click.

### Step 7: Add Production Hardening
- Add validation with Zod.
- Add error handling.
- Add loading skeletons.

## 8. Recommended Folder Structure

src/
  app/
    api/
      runners/
        route.ts
      runners/[id]/route.ts
    map/
      page.tsx
  components/
    map/
      RunnerMap.tsx
      RunnerMarker.tsx
      RunnerFilters.tsx
      RunnerDetails.tsx
  lib/
    db.ts
    prisma.ts
  types/
    runner.ts

## 9. Risks and Mitigations

### Risk: Too much complexity in the first pass
Mitigation:
- Keep MVP limited to static or slowly changing data.

### Risk: Map performance issues
Mitigation:
- Use clustering and limit initial marker count.

### Risk: Poor data quality
Mitigation:
- Validate lat/lng values and use a clear schema.

## 10. Recommended MVP Definition
The first version should include:
- a map showing runner markers
- runner names in popups
- simple filters
- basic API-backed data loading

This is the right scope to validate the concept before adding live tracking.

## 11. Suggested Delivery Order
1. Map renders correctly
2. Backend returns runner data
3. Markers appear dynamically
4. Filtering works
5. Detail view works
6. Optional live updates later

## 12. Recommendation
Start with the simplest architecture that proves the core experience:
- Next.js + Leaflet + API routes + database

This is the fastest path to a working prototype without over-engineering.
