import type { Runner } from "@/lib/types";

type SortMode = "rank" | "name" | "status";

const statusStyles: Record<Runner["status"], string> = {
  Live: "bg-emerald-100 text-emerald-700",
  Checkpoint: "bg-amber-100 text-amber-700",
  Paused: "bg-slate-100 text-slate-700",
  Finished: "bg-blue-100 text-blue-700",
};

export function RunnerTable({
  runners,
  selectedRunnerId,
  onSelectRunner,
  sortMode,
  onSortModeChange,
}: {
  runners: Runner[];
  selectedRunnerId: number | null;
  onSelectRunner: (runnerId: number) => void;
  sortMode: SortMode;
  onSortModeChange: (sortMode: SortMode) => void;
}) {
  return (
    <section id="runners" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Athletes</h2>
          <p className="text-sm text-slate-500">Live status and recent checkpoints</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            Sort
            <select
              value={sortMode}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500"
              onChange={(event) => onSortModeChange(event.target.value as SortMode)}
            >
              <option value="rank">Rank</option>
              <option value="name">Name</option>
              <option value="status">Status</option>
            </select>
          </label>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {runners.length} visible
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full table-fixed divide-y divide-slate-200 text-sm">
          <colgroup>
            <col className="w-[10%]" />
            <col className="w-[18%]" />
            <col className="w-[16%]" />
            <col className="w-[15%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Athlete</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Checkpoint</th>
              <th className="px-4 py-3">Speed</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {runners.map((runner) => (
              <tr
                key={runner.id}
                className={`cursor-pointer transition hover:bg-slate-50 ${
                  runner.id === selectedRunnerId ? "bg-emerald-50" : ""
                }`}
                onClick={() => onSelectRunner(runner.id)}
              >
                <td className="px-4 py-3 font-semibold text-slate-800">#{runner.rank}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{runner.name}</td>
                <td className="px-4 py-3 text-slate-600">{runner.team}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[runner.status]}`}>
                    {runner.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{runner.checkpoint}</td>
                <td className="px-4 py-3 text-slate-600">{runner.speed}</td>
                <td className="px-4 py-3 text-slate-600">{runner.lastUpdated}</td>
              </tr>
            ))}

            {runners.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                  No athletes match this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
