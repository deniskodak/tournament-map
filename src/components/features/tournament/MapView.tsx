"use client";

import { useEffect } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RaceRoute, Runner } from "@/lib/types";

const createIcon = (color: string, size = 14) =>
  L.divIcon({
    html: `<div class="runner-marker-dot" style="background:${color};width:${size}px;height:${size}px"></div>`,
    className: "runner-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

const checkpointIcon = createIcon("#f59e0b", 12);
const selectedRunnerIcon = createIcon("#dc2626", 18);

function MapCamera({ routes }: { routes: RaceRoute[] }) {
  const map = useMap();
  const primaryRoute = routes[0];

  useEffect(() => {
    if (primaryRoute) {
      map.setView(primaryRoute.center, primaryRoute.zoom, { animate: true });
    }
  }, [map, primaryRoute]);

  return null;
}

export function MapView({
  runners,
  routes,
  selectedRunnerId,
  onSelectRunner,
}: {
  runners: Runner[];
  routes: RaceRoute[];
  selectedRunnerId: number | null;
  onSelectRunner: (runnerId: number) => void;
}) {
  const primaryRoute = routes[0];

  return (
    <div className="h-[420px] overflow-hidden rounded-2xl border border-slate-200">
      <MapContainer
        center={primaryRoute.center}
        zoom={primaryRoute.zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapCamera routes={routes} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.coordinates}
            pathOptions={{ color: route.color, weight: 4, opacity: 0.75 }}
          />
        ))}

        {routes.flatMap((route) =>
          route.checkpoints.map((checkpoint, index) => (
            <Marker key={`${route.id}-${checkpoint.name}`} position={checkpoint.position} icon={checkpointIcon}>
              <Popup>
                {route.name} - {checkpoint.name} ({index + 1})
              </Popup>
            </Marker>
          )),
        )}

        {runners.map((runner) => {
          const route = routes.find((item) => item.id === runner.routeId);
          const runnerIcon = createIcon(route?.color ?? "#0f766e");

          return (
            <Marker
              key={runner.id}
              position={[runner.latitude, runner.longitude]}
              icon={runner.id === selectedRunnerId ? selectedRunnerIcon : runnerIcon}
              eventHandlers={{ click: () => onSelectRunner(runner.id) }}
            >
              <Popup>
                <div className="space-y-1">
                  <p className="font-semibold">{runner.name}</p>
                  <p className="text-sm text-slate-600">{runner.team}</p>
                  <p className="text-sm text-slate-600">Status: {runner.status}</p>
                  <p className="text-sm text-slate-600">Speed: {runner.speed}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
