"use client";

import dynamic from "next/dynamic";
import type { RaceRoute, Runner } from "@/lib/types";

const MapView = dynamic(
  () => import("@/components/features/tournament/MapView").then((mod) => mod.MapView),
  { ssr: false },
);

export function MapPanelClient({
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
  return (
    <MapView
      runners={runners}
      routes={routes}
      selectedRunnerId={selectedRunnerId}
      onSelectRunner={onSelectRunner}
    />
  );
}
