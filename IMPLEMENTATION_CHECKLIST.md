# Detailed Implementation Checklist for Live Runner Map

## 1. Product Scope
Build a tournament runner map that can:
- show runners on a map
- display runner names and status
- show their current position on a track or route
- update positions live during an event
- support multiple races or tournaments

## 2. Core User Stories
- As a viewer, I can open the map and see runners.
- As a viewer, I can see each runner’s name and current status.
- As an organizer, I can update a runner’s position.
- As a viewer, I can see updates in near real time.
- As an organizer, I can assign runners to a tournament or race.

## 3. System Components

### Frontend
- Map page
- Runner marker rendering
- Filter controls
- Live update handling
- Detail panel for selected runner

### Backend/API
- REST endpoints for runners
- WebSocket or polling endpoint for live updates
- Authentication for admin actions

### Data Layer
- Runner table
- Tournament table
- Race/track table
- Location update history table

## 4. Detailed Checklist

### Phase A — Foundation
- [ ] Confirm the Next.js app is running locally
- [ ] Install Leaflet and react-leaflet
- [ ] Create a basic map page
- [ ] Add a default center and zoom level
- [ ] Render a sample marker

### Phase B — Runner Data Model
- [ ] Define runner fields: id, name, team, status, latitude, longitude, lastUpdatedAt
- [ ] Define tournament fields: id, name, date, location
- [ ] Define race/track fields: id, tournamentId, name, routeGeoJson or polyline
- [ ] Add optional runner-to-race association

### Phase C — Backend API
- [ ] Create GET /api/runners for listing runners
- [ ] Create GET /api/runners/[id] for runner details
- [ ] Create POST /api/runners/location to update current position
- [ ] Create GET /api/tournaments for tournament listing
- [ ] Create GET /api/races/[id] to fetch track and runner data

### Phase D — Frontend Integration
- [ ] Fetch runner data from the API
- [ ] Render markers dynamically on the map
- [ ] Show runner names in popups or labels
- [ ] Show status colors per runner
- [ ] Add click interaction to open a detail card

### Phase E — Tournament Experience
- [ ] Allow selecting a tournament from a dropdown or list
- [ ] Show only runners belonging to the selected event
- [ ] Display the race track/route on the map
- [ ] Highlight the current section of the route if needed

### Phase F — Live Updates
- [ ] Choose update strategy: polling or WebSocket
- [ ] Implement periodic refresh every few seconds
- [ ] Update marker positions without full page reload
- [ ] Display “last updated” timestamps
- [ ] Handle network interruptions gracefully

### Phase G — UX Enhancements
- [ ] Add filtering by status, team, or race
- [ ] Add clustering for dense marker areas
- [ ] Add zoom-to-runner behavior
- [ ] Add legend for status color meanings
- [ ] Add loading and empty states

### Phase H — Reliability and Security
- [ ] Validate coordinates before storing them
- [ ] Prevent invalid or spoofed updates if needed
- [ ] Add authentication for admin update endpoints
- [ ] Add rate limiting for live update traffic
- [ ] Add logging and monitoring

## 5. How It Works for Tournaments

### Tournament Setup Flow
1. Create a tournament record.
2. Create one or more races/tracks for that tournament.
3. Register runners to the tournament or race.
4. Assign each runner a starting point or route segment.
5. Start the event.

### During the Race
1. The system receives updates from the runner tracking source.
2. Each update includes:
   - runner id
   - latitude
   - longitude
   - timestamp
   - status
3. The backend stores the new position.
4. The frontend receives the update and redraws the runner position.
5. Viewers see the runner move on the map in near real time.

## 6. How Live Tracking Can Work

### Option A — Polling (simple MVP)
- The frontend requests the latest runner data every 5–10 seconds.
- Good for early versions and small events.
- Easy to implement.

### Option B — WebSockets (better for real-time)
- The server pushes updates immediately when a position changes.
- Better for a live tournament experience.
- More scalable for multiple viewers.

### Option C — Hybrid
- Use polling for initial data load.
- Use WebSocket for live updates after the session starts.

## 7. Track and Route Representation
For a race or tournament, the track can be represented in one of these ways:
- simple polyline coordinates
- GeoJSON route data
- pre-defined checkpoints

Recommended approach:
- store the route as a polyline in GeoJSON or an array of coordinates
- draw it on the map as a route line
- place runners along it with positions relative to the route

## 8. Data Flow Example
1. Runner device or app sends position update.
2. Backend validates and stores the location.
3. Backend pushes update to connected clients.
4. Frontend updates the marker position on the map.
5. UI shows latest time and status.

## 9. MVP Recommendation
For the first version, keep it simple:
- use a map with static or semi-live runner markers
- update positions every 5–10 seconds
- support one tournament at a time
- show names, status, and current position

## 10. Suggested Milestones
- Milestone 1: map renders with sample runner markers
- Milestone 2: API returns real stored runner data
- Milestone 3: tournament selection and route display work
- Milestone 4: live updates are visible to viewers
- Milestone 5: filtering and polished UI are added
