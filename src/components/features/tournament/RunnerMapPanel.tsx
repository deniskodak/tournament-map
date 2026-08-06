import type { RaceRoute, Runner } from "@/lib/types";
import { MapPanelClient } from "@/components/features/tournament/MapPanelClient";

export function RunnerMapPanel({
  runners,
  routes,
  selectedRunnerId,
}: {
  runners: Runner[];
  routes: RaceRoute[];
  selectedRunnerId: number | null;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-900">Route map</h2>
          <p className="text-sm text-slate-500">Interactive map showing active routes and athlete positions</p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          Live route
        </span>
      </div>

      <MapPanelClient
        runners={runners}
        routes={routes}
        selectedRunnerId={selectedRunnerId}
      />
    </section>
  );
}
