"use client";

import { memo, useEffect, useMemo, useRef } from "react";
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
const selectedRunnerIcon = createIcon("#dc2626", 22);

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

function SelectedRunnerCamera({
  runners,
  selectedRunnerId,
}: {
  runners: Runner[];
  selectedRunnerId: number | null;
}) {
  const map = useMap();
  const previousSelectedRunnerId = useRef<number | null>(null);
  const selectedRunner = runners.find((runner) => runner.id === selectedRunnerId);

  useEffect(() => {
    if (!selectedRunner || previousSelectedRunnerId.current === selectedRunnerId) {
      return;
    }

    previousSelectedRunnerId.current = selectedRunnerId;
    const target: [number, number] = [selectedRunner.latitude, selectedRunner.longitude];
    const nextZoom = Math.max(map.getZoom(), 14);
    map.flyTo(target, nextZoom, { animate: true, duration: 0.75 });
  }, [map, selectedRunner, selectedRunnerId]);

  return null;
}

const RouteLayers = memo(function RouteLayers({ routes }: { routes: RaceRoute[] }) {
  return (
    <>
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
    </>
  );
});

const RunnerMarkers = memo(function RunnerMarkers({
  runners,
  routeColorsById,
}: {
  runners: Runner[];
  routeColorsById: Map<string, string>;
}) {
  return (
    <>
      {runners.map((runner) => {
        const runnerIcon = createIcon(routeColorsById.get(runner.routeId) ?? "#0f766e");

        return (
          <Marker
            key={runner.id}
            position={[runner.latitude, runner.longitude]}
            icon={runnerIcon}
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
    </>
  );
});

function SelectedRunnerMarker({
  runners,
  selectedRunnerId,
}: {
  runners: Runner[];
  selectedRunnerId: number | null;
}) {
  const selectedRunner = runners.find((runner) => runner.id === selectedRunnerId);

  if (!selectedRunner) {
    return null;
  }

  return (
    <Marker
      position={[selectedRunner.latitude, selectedRunner.longitude]}
      icon={selectedRunnerIcon}
      interactive={false}
      zIndexOffset={1000}
    />
  );
}

export function MapView({
  runners,
  routes,
  selectedRunnerId,
}: {
  runners: Runner[];
  routes: RaceRoute[];
  selectedRunnerId: number | null;
}) {
  const primaryRoute = routes[0];
  const routeColorsById = useMemo(
    () => new Map(routes.map((route) => [route.id, route.color])),
    [routes],
  );

  return (
    <div className="h-[480px] overflow-hidden rounded-2xl border border-slate-200">
      <MapContainer
        center={primaryRoute.center}
        zoom={primaryRoute.zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapCamera routes={routes} />
        <SelectedRunnerCamera runners={runners} selectedRunnerId={selectedRunnerId} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RouteLayers routes={routes} />
        <RunnerMarkers runners={runners} routeColorsById={routeColorsById} />
        <SelectedRunnerMarker runners={runners} selectedRunnerId={selectedRunnerId} />
      </MapContainer>
    </div>
  );
}
