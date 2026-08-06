import type { Runner } from "@/lib/types";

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
}: {
  runners: Runner[];
  selectedRunnerId: number | null;
  onSelectRunner: (runnerId: number) => void;
}) {
  return (
    <section id="runners" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Runners</h2>
          <p className="text-sm text-slate-500">Live status and recent checkpoints</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {runners.length} visible
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-4 py-3">Runner</th>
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
                <td className="px-4 py-3 font-medium text-slate-800">{runner.name}</td>
                <td className="px-4 py-3 text-slate-600">{runner.team}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[runner.status]}`}>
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
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                  No runners match this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
