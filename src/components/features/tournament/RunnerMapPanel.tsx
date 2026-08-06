import type { RaceRoute, Runner } from "@/lib/types";
import { MapPanelClient } from "@/components/features/tournament/MapPanelClient";

export function RunnerMapPanel({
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Route map</h2>
          <p className="text-sm text-slate-500">Interactive map showing the track and current runner positions</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          Live route
        </span>
      </div>

      <MapPanelClient
        runners={runners}
        routes={routes}
        selectedRunnerId={selectedRunnerId}
        onSelectRunner={onSelectRunner}
      />
    </section>
  );
}
