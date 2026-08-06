# Tournament Map

A live multisport tournament map demo built with Next.js, React, Tailwind CSS, Leaflet, and React Leaflet.

The app simulates a live event dashboard for runners, cyclists, and kayakers. It is currently frontend-only, using mocked data and local browser state instead of a backend API.

## Features

- Live map with athlete markers and route overlays
- Tabs for running, cycling, and kayaking
- Multiple routes per discipline
- Mocked live movement with realistic slower pacing
- Athlete table with rank-first sorting
- Sort athletes by rank, name, or status
- Filter by status, team, and route
- Row selection focuses the map on the selected athlete
- Selected athlete is highlighted with a larger marker
- Scrollable live feed with custom scrollbar styling
- Pause, resume, and reset simulation controls
- Simulation state persists in `localStorage`

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Leaflet
- React Leaflet

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

```bash
npm run lint
npm run build
```

## Project Structure

```txt
src/
  app/
    page.tsx
    globals.css
  components/
    features/tournament/
      TournamentDashboard.tsx
      RunnerTable.tsx
      RunnerMapPanel.tsx
      MapPanelClient.tsx
      MapView.tsx
      LiveFeed.tsx
    shared/
      SiteHeader.tsx
      SiteFooter.tsx
  lib/
    mock-data.ts
    types.ts
```

## Notes

This is a prototype-style live dashboard. Athlete positions, ranks, routes, and feed events are mocked on the frontend. Refreshes preserve the current simulation through `localStorage`; use the reset button to return to the seeded state.
