import type { FeedItem } from "@/lib/types";

const toneStyles: Record<FeedItem["tone"], string> = {
  info: "border-slate-800 bg-slate-800/70",
  success: "border-emerald-500/30 bg-emerald-500/10",
  warning: "border-amber-500/30 bg-amber-500/10",
};

export function LiveFeed({ items }: { items: FeedItem[] }) {
  return (
    <section id="live" className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-100 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Live updates</h2>
          <p className="text-sm text-slate-400">Recent event activity and checkpoints</p>
        </div>
        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
          Streaming
        </span>
      </div>

      <div className="live-feed-scroll max-h-[400px] space-y-3 overflow-y-auto pr-2">
        {items.map((item) => (
          <div key={item.id} className={`rounded-xl border p-3 ${toneStyles[item.tone]}`}>
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-white">{item.title}</p>
              <span className="shrink-0 text-xs font-medium text-slate-400">{item.time}</span>
            </div>
            <p className="mt-1 text-sm text-slate-400">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
