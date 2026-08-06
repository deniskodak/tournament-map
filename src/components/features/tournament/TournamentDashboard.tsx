"use client";

import { useEffect, useMemo, useState } from "react";
import { LiveFeed } from "@/components/features/tournament/LiveFeed";
import { RunnerMapPanel } from "@/components/features/tournament/RunnerMapPanel";
import { RunnerTable } from "@/components/features/tournament/RunnerTable";
import { feedItems as seedFeedItems, raceRoutes, runners as seedRunners, tournamentData } from "@/lib/mock-data";
import type { FeedItem, RaceRoute, Runner, RunnerStatus } from "@/lib/types";

const runnerStatuses: Array<RunnerStatus | "All"> = ["All", "Live", "Checkpoint", "Paused", "Finished"];
const routeOptions = [{ id: "all", name: "All routes" }, ...raceRoutes.map((route) => ({ id: route.id, name: route.name }))];

const eventTemplates = [
  { title: "Pace surge", detail: "picked up speed through the latest split.", tone: "success" },
  { title: "Checkpoint clear", detail: "registered a clean checkpoint scan.", tone: "info" },
  { title: "Short slowdown", detail: "lost a little pace near the climb.", tone: "warning" },
] satisfies Array<{ title: string; detail: string; tone: FeedItem["tone"] }>;

function getRunnerPosition(route: RaceRoute, progress: number): [number, number] {
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const segmentCount = route.coordinates.length - 1;
  const scaledProgress = clampedProgress * segmentCount;
  const startIndex = Math.min(Math.floor(scaledProgress), segmentCount - 1);
  const segmentProgress = scaledProgress - startIndex;
  const start = route.coordinates[startIndex];
  const end = route.coordinates[startIndex + 1];

  return [
    start[0] + (end[0] - start[0]) * segmentProgress,
    start[1] + (end[1] - start[1]) * segmentProgress,
  ];
}

function advanceRunners(currentRunners: Runner[]) {
  return currentRunners.map((runner) => {
    if (runner.status === "Finished") {
      return runner;
    }

    const route = raceRoutes.find((item) => item.id === runner.routeId);

    if (!route) {
      return runner;
    }

    const baseStep = runner.status === "Paused" ? 0.0006 : runner.status === "Checkpoint" ? 0.0024 : 0.0045;
    const wobble = ((runner.id % 3) + 1) * 0.00045;
    const nextProgress = Math.min(1, runner.progress + baseStep + wobble);
    const [latitude, longitude] = getRunnerPosition(route, nextProgress);
    const checkpoint = Math.min(
      tournamentData.checkpointCount,
      Math.max(1, Math.ceil(nextProgress * tournamentData.checkpointCount)),
    );
    const status: RunnerStatus =
      nextProgress >= 1 ? "Finished" : checkpoint !== runner.checkpoint ? "Checkpoint" : runner.status === "Paused" ? "Paused" : "Live";

    return {
      ...runner,
      status,
      latitude,
      longitude,
      checkpoint,
      progress: nextProgress,
      lastUpdated: "Just now",
      speed: status === "Finished" ? "0 km/h" : `${(9.2 + runner.id * 0.37 + nextProgress * 3).toFixed(1)} km/h`,
    };
  });
}

function createFeedItem(runners: Runner[], tick: number): FeedItem {
  const runner = runners[tick % runners.length];
  const route = raceRoutes.find((item) => item.id === runner.routeId);
  const template = eventTemplates[tick % eventTemplates.length];

  return {
    id: Date.now(),
    title: `${template.title}: ${runner.name}`,
    detail: `${runner.team} ${template.detail} ${route ? `Route: ${route.name}.` : ""}`,
    time: "Now",
    tone: template.tone,
  };
}

export function TournamentDashboard() {
  const [runners, setRunners] = useState<Runner[]>(seedRunners);
  const [liveFeedItems, setLiveFeedItems] = useState<FeedItem[]>(seedFeedItems);
  const [statusFilter, setStatusFilter] = useState<RunnerStatus | "All">("All");
  const [teamFilter, setTeamFilter] = useState("All");
  const [routeFilter, setRouteFilter] = useState("all");
  const [selectedRunnerId, setSelectedRunnerId] = useState<number | null>(seedRunners[0]?.id ?? null);

  useEffect(() => {
    let tick = 0;

    const interval = window.setInterval(() => {
      tick += 1;
      setRunners((currentRunners) => {
        const nextRunners = advanceRunners(currentRunners);

        if (tick % 8 === 0) {
          const nextItem = createFeedItem(nextRunners, tick);
          setLiveFeedItems((currentItems) => [nextItem, ...currentItems].slice(0, 8));
        }

        return nextRunners;
      });
    }, 750);

    return () => window.clearInterval(interval);
  }, []);

  const teams = useMemo(
    () => ["All", ...Array.from(new Set(runners.map((runner) => runner.team)))],
    [runners],
  );

  const selectedRoute = raceRoutes.find((route) => route.id === routeFilter) ?? raceRoutes[0];

  const filteredRunners = useMemo(
    () =>
      runners.filter((runner) => {
        const matchesStatus = statusFilter === "All" || runner.status === statusFilter;
        const matchesTeam = teamFilter === "All" || runner.team === teamFilter;
        const matchesRoute = routeFilter === "all" || runner.routeId === routeFilter;
        return matchesStatus && matchesTeam && matchesRoute;
      }),
    [runners, routeFilter, statusFilter, teamFilter],
  );

  const visibleRoutes = routeFilter === "all" ? raceRoutes : [selectedRoute];
  const selectedRunner = filteredRunners.find((runner) => runner.id === selectedRunnerId) ?? filteredRunners[0] ?? null;

  return (
    <main id="overview" className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-600">
              {tournamentData.status}
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">
              {tournamentData.name}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {tournamentData.location} - {tournamentData.date}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Mode</p>
              <p className="mt-1 font-semibold text-slate-900">Mock live</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Active</p>
              <p className="mt-1 font-semibold text-slate-900">
                {runners.filter((runner) => runner.status === "Live").length} runners
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Checkpoint</p>
              <p className="mt-1 font-semibold text-slate-900">
                {selectedRunner?.checkpoint ?? 0} / {tournamentData.checkpointCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {runnerStatuses.map((status) => (
            <button
              key={status}
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                statusFilter === status
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            Route
            <select
              value={routeFilter}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500"
              onChange={(event) => setRouteFilter(event.target.value)}
            >
              {routeOptions.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            Team
            <select
              value={teamFilter}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500"
              onChange={(event) => setTeamFilter(event.target.value)}
            >
              {teams.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <RunnerTable
          runners={filteredRunners}
          selectedRunnerId={selectedRunner?.id ?? null}
          onSelectRunner={setSelectedRunnerId}
        />
        <RunnerMapPanel
          runners={filteredRunners}
          routes={visibleRoutes}
          selectedRunnerId={selectedRunner?.id ?? null}
          onSelectRunner={setSelectedRunnerId}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Route snapshot</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {visibleRoutes.map((route) => `${route.name}: ${route.distance}, ${route.ascent} ascent`).join(" / ")}
          </p>
        </div>
        <LiveFeed items={liveFeedItems} />
      </section>
    </main>
  );
}
