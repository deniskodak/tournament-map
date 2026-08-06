# Codex Implementation Plan

## Objective
Turn the current tournament dashboard into a stronger live-map MVP by replacing the mock-only experience with a simple API-backed flow while preserving the existing feature-based structure.

## Current State
- The app builds successfully.
- The home page renders a tournament dashboard shell.
- The map view is implemented with Leaflet and shows route checkpoints plus runner markers.
- Runner data is still coming from mock data in the shared mock-data module.

## Primary Goal for the Next Iteration
Make the app feel like a real live runner experience by:
- loading runner data from an API layer,
- keeping the map and runner table in sync,
- adding basic filtering and loading states,
- and preparing the codebase for future live polling or WebSocket updates.

## Recommended Execution Order

### 1) Establish a stable data contract
Create a small shared data layer for runner and tournament entities.

Focus:
- define clear TypeScript types for runners, tournaments, and feed items,
- keep the current mock data as seed data for development,
- avoid scattering ad-hoc object shapes across components.

Suggested files:
- src/lib/mock-data.ts
- optionally src/lib/types.ts

### 2) Add API routes for the MVP
Implement lightweight API endpoints that return data in the shape the UI already expects.

Suggested endpoints:
- GET /api/runners
- GET /api/tournaments
- GET /api/runners/[id] (optional but useful)
- POST /api/runners/location (optional for future updates)

Use the current mock data as the initial in-memory response source so the app can proceed quickly without a database.

### 3) Replace mock consumption in the UI
Wire the dashboard and map components to consume data from the API layer instead of importing mock data directly.

Files to update:
- src/components/features/tournament/TournamentDashboard.tsx
- src/components/features/tournament/RunnerTable.tsx
- src/components/features/tournament/RunnerMapPanel.tsx
- src/components/features/tournament/MapView.tsx

Implementation notes:
- keep the current component structure,
- fetch data once on load,
- add loading, empty, and error states,
- ensure the map and table reflect the same selected dataset.

### 4) Add simple interaction improvements
Improve the experience without overcomplicating the architecture.

Suggested features:
- filter runners by status or team,
- highlight the selected runner in the table and on the map,
- show a runner detail card or summary panel,
- make the map markers reflect the current filtered list.

### 5) Prepare for live updates
The app should be ready for near-real-time updates without a full rewrite.

Suggested approach:
- add polling every 5–10 seconds,
- refresh runner positions from the API,
- preserve the existing UI while updating marker positions smoothly.

### 6) Keep the architecture clean
Do not collapse the app into one large page component.

Continue using:
- page.tsx as the shell,
- a tournament feature area for the dashboard,
- focused subcomponents for the table, map, and feed.

## Files Most Likely to Change
- src/app/page.tsx
- src/components/features/tournament/TournamentDashboard.tsx
- src/components/features/tournament/RunnerTable.tsx
- src/components/features/tournament/RunnerMapPanel.tsx
- src/components/features/tournament/MapView.tsx
- src/components/features/tournament/MapPanelClient.tsx
- src/lib/mock-data.ts
- src/app/api/runner/route.ts (new)
- src/app/api/tournaments/route.ts (new)

## Acceptance Criteria
The next implementation is considered done when:
- the app loads without errors,
- runner data is fetched from an API route instead of being imported directly from mock data,
- the runner table and map show the same runner set,
- the UI handles loading and empty states cleanly,
- the project still builds successfully after the changes.

## Suggested Implementation Scope for the First Pass
Keep the first pass small and reliable:
- use in-memory API responses,
- support one tournament view,
- keep the existing mock data as seed data,
- avoid introducing a database yet,
- focus on data flow and UI consistency first.
