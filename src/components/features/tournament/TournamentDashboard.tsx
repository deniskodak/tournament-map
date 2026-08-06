"use client";

import { useEffect, useMemo, useState } from "react";
import { LiveFeed } from "@/components/features/tournament/LiveFeed";
import { RunnerMapPanel } from "@/components/features/tournament/RunnerMapPanel";
import { RunnerTable } from "@/components/features/tournament/RunnerTable";
import {
  disciplineLabels,
  feedItems as seedFeedItems,
  raceRoutes,
  runners as seedRunners,
  tournamentData,
} from "@/lib/mock-data";
import type { Discipline, FeedItem, RaceRoute, Runner, RunnerStatus } from "@/lib/types";

const disciplines: Discipline[] = ["running", "cycling", "kayaking"];
const runnerStatuses: Array<RunnerStatus | "All"> = ["All", "Live", "Checkpoint", "Paused", "Finished"];
const storageKey = "tournament-map-simulation-v3";
const storageVersion = 3;
type SortMode = "rank" | "name" | "status";

const eventTemplates: Record<Discipline, Array<{ title: string; detail: string; tone: FeedItem["tone"] }>> = {
  running: [
    { title: "Pace surge", detail: "picked up speed through the latest split.", tone: "success" },
    { title: "Checkpoint clear", detail: "registered a clean checkpoint scan.", tone: "info" },
    { title: "Short slowdown", detail: "lost a little pace near the climb.", tone: "warning" },
  ],
  cycling: [
    { title: "Attack launched", detail: "opened a small gap on the road section.", tone: "success" },
    { title: "Split recorded", detail: "passed the timing mat with the chase group nearby.", tone: "info" },
    { title: "Mechanical check", detail: "lost momentum after a brief roadside stop.", tone: "warning" },
  ],
  kayaking: [
    { title: "Clean buoy turn", detail: "rounded the marker without losing rhythm.", tone: "success" },
    { title: "Current shift", detail: "is tracking a smoother line through the water.", tone: "info" },
    { title: "Holding position", detail: "slowed near the shoreline checkpoint.", tone: "warning" },
  ],
};

const speedProfiles: Record<Discipline, { base: number; progressBoost: number; idBoost: number }> = {
  running: { base: 9.2, progressBoost: 3, idBoost: 0.37 },
  cycling: { base: 28, progressBoost: 8, idBoost: 0.58 },
  kayaking: { base: 6.8, progressBoost: 2.4, idBoost: 0.18 },
};

const stepProfiles: Record<Discipline, { paused: number; checkpoint: number; live: number }> = {
  running: { paused: 0.00003, checkpoint: 0.00008, live: 0.00014 },
  cycling: { paused: 0.00004, checkpoint: 0.00012, live: 0.00022 },
  kayaking: { paused: 0.00002, checkpoint: 0.00006, live: 0.0001 },
};

type StoredSimulationState = {
  version: typeof storageVersion;
  activeDiscipline: Discipline;
  runners: Runner[];
  liveFeedItems: FeedItem[];
  statusFilter: RunnerStatus | "All";
  teamFilter: string;
  routeFilter: string;
  sortMode?: SortMode;
  selectedRunnerId: number | null;
  isPaused: boolean;
};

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

    const stepProfile = stepProfiles[runner.discipline];
    const baseStep =
      runner.status === "Paused" ? stepProfile.paused : runner.status === "Checkpoint" ? stepProfile.checkpoint : stepProfile.live;
    const wobble = ((runner.id % 3) + 1) * baseStep * 0.1;
    const nextProgress = Math.min(1, runner.progress + baseStep + wobble);
    const [latitude, longitude] = getRunnerPosition(route, nextProgress);
    const checkpoint = Math.min(
      tournamentData.checkpointCount,
      Math.max(1, Math.ceil(nextProgress * tournamentData.checkpointCount)),
    );
    const status: RunnerStatus =
      nextProgress >= 1 ? "Finished" : checkpoint !== runner.checkpoint ? "Checkpoint" : runner.status === "Paused" ? "Paused" : "Live";
    const speedProfile = speedProfiles[runner.discipline];

    return {
      ...runner,
      status,
      latitude,
      longitude,
      checkpoint,
      progress: nextProgress,
      lastUpdated: "Just now",
      speed:
        status === "Finished"
          ? "0 km/h"
          : `${(speedProfile.base + runner.id * speedProfile.idBoost + nextProgress * speedProfile.progressBoost).toFixed(1)} km/h`,
    };
  });
}

function createFeedItem(runners: Runner[], activeDiscipline: Discipline, tick: number): FeedItem {
  const disciplineRunners = runners.filter((runner) => runner.discipline === activeDiscipline);
  const runner = disciplineRunners[tick % disciplineRunners.length];
  const route = raceRoutes.find((item) => item.id === runner.routeId);
  const templates = eventTemplates[activeDiscipline];
  const template = templates[tick % templates.length];

  return {
    id: Date.now(),
    discipline: activeDiscipline,
    title: `${template.title}: ${runner.name}`,
    detail: `${runner.team} ${template.detail} ${route ? `Route: ${route.name}.` : ""}`,
    time: "Now",
    tone: template.tone,
  };
}

function isStoredSimulationState(value: unknown): value is StoredSimulationState {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const state = value as StoredSimulationState;

  return (
    state.version === storageVersion &&
    disciplines.includes(state.activeDiscipline) &&
    Array.isArray(state.runners) &&
    Array.isArray(state.liveFeedItems)
  );
}

function readStoredSimulationState() {
  try {
    const rawState = window.localStorage.getItem(storageKey);

    if (!rawState) {
      return null;
    }

    const parsedState: unknown = JSON.parse(rawState);
    return isStoredSimulationState(parsedState) ? parsedState : null;
  } catch {
    return null;
  }
}

export function TournamentDashboard() {
  const [activeDiscipline, setActiveDiscipline] = useState<Discipline>("running");
  const [runners, setRunners] = useState<Runner[]>(seedRunners);
  const [liveFeedItems, setLiveFeedItems] = useState<FeedItem[]>(seedFeedItems);
  const [statusFilter, setStatusFilter] = useState<RunnerStatus | "All">("All");
  const [teamFilter, setTeamFilter] = useState("All");
  const [routeFilter, setRouteFilter] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("rank");
  const [selectedRunnerId, setSelectedRunnerId] = useState<number | null>(seedRunners[0]?.id ?? null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const storedState = readStoredSimulationState();

      if (storedState) {
        setActiveDiscipline(storedState.activeDiscipline);
        setRunners(storedState.runners);
        setLiveFeedItems(storedState.liveFeedItems);
        setStatusFilter(storedState.statusFilter);
        setTeamFilter(storedState.teamFilter);
        setRouteFilter(storedState.routeFilter);
        setSortMode(storedState.sortMode ?? "rank");
        setSelectedRunnerId(storedState.selectedRunnerId);
        setIsPaused(storedState.isPaused);
      }

      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isHydrated || isPaused) {
      return;
    }

    let tick = 0;

    const interval = window.setInterval(() => {
      tick += 1;
      setRunners((currentRunners) => {
        const nextRunners = advanceRunners(currentRunners);

        if (tick % 8 === 0) {
          const nextItem = createFeedItem(nextRunners, activeDiscipline, tick);
          setLiveFeedItems((currentItems) => [nextItem, ...currentItems].slice(0, 12));
        }

        return nextRunners;
      });
    }, 750);

    return () => window.clearInterval(interval);
  }, [activeDiscipline, isHydrated, isPaused]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const nextStoredState: StoredSimulationState = {
      version: storageVersion,
      activeDiscipline,
      runners,
      liveFeedItems,
      statusFilter,
      teamFilter,
      routeFilter,
      sortMode,
      selectedRunnerId,
      isPaused,
    };

    window.localStorage.setItem(storageKey, JSON.stringify(nextStoredState));
  }, [
    activeDiscipline,
    isHydrated,
    isPaused,
    liveFeedItems,
    routeFilter,
    runners,
    selectedRunnerId,
    sortMode,
    statusFilter,
    teamFilter,
  ]);

  const disciplineRunners = useMemo(
    () => runners.filter((runner) => runner.discipline === activeDiscipline),
    [activeDiscipline, runners],
  );
  const disciplineRoutes = useMemo(
    () => raceRoutes.filter((route) => route.discipline === activeDiscipline),
    [activeDiscipline],
  );
  const routeOptions = useMemo(
    () => [{ id: "all", name: "All routes" }, ...disciplineRoutes.map((route) => ({ id: route.id, name: route.name }))],
    [disciplineRoutes],
  );
  const teams = useMemo(
    () => ["All", ...Array.from(new Set(disciplineRunners.map((runner) => runner.team)))],
    [disciplineRunners],
  );
  const selectedRoute = disciplineRoutes.find((route) => route.id === routeFilter) ?? disciplineRoutes[0];

  const filteredRunners = useMemo(
    () =>
      disciplineRunners
        .filter((runner) => {
          const matchesStatus = statusFilter === "All" || runner.status === statusFilter;
          const matchesTeam = teamFilter === "All" || runner.team === teamFilter;
          const matchesRoute = routeFilter === "all" || runner.routeId === routeFilter;
          return matchesStatus && matchesTeam && matchesRoute;
        })
        .toSorted((firstRunner, secondRunner) => {
          if (sortMode === "name") {
            return firstRunner.name.localeCompare(secondRunner.name);
          }

          if (sortMode === "status") {
            return firstRunner.status.localeCompare(secondRunner.status) || firstRunner.rank - secondRunner.rank;
          }

          return firstRunner.rank - secondRunner.rank;
        }),
    [disciplineRunners, routeFilter, sortMode, statusFilter, teamFilter],
  );

  const visibleRoutes = useMemo(
    () => (routeFilter === "all" ? disciplineRoutes : [selectedRoute]),
    [disciplineRoutes, routeFilter, selectedRoute],
  );
  const selectedRunner = filteredRunners.find((runner) => runner.id === selectedRunnerId) ?? filteredRunners[0] ?? null;
  const visibleFeedItems = liveFeedItems.filter((item) => item.discipline === activeDiscipline).slice(0, 8);

  function handleDisciplineChange(discipline: Discipline) {
    setActiveDiscipline(discipline);
    setRouteFilter("all");
    setTeamFilter("All");
    setStatusFilter("All");
    setSortMode("rank");
    setSelectedRunnerId(seedRunners.find((runner) => runner.discipline === discipline)?.id ?? null);
  }

  function handleResetSimulation() {
    setRunners(seedRunners);
    setLiveFeedItems(seedFeedItems);
    setStatusFilter("All");
    setTeamFilter("All");
    setRouteFilter("all");
    setSortMode("rank");
    setSelectedRunnerId(seedRunners.find((runner) => runner.discipline === activeDiscipline)?.id ?? null);
    setIsPaused(false);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <main id="overview" className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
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
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Discipline</p>
              <p className="mt-1 font-semibold text-slate-900">{disciplineLabels[activeDiscipline]}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Active</p>
              <p className="mt-1 font-semibold text-slate-900">
                {disciplineRunners.filter((runner) => runner.status === "Live").length} athletes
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

      <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 gap-2 sm:grid-cols-3">
            {disciplines.map((discipline) => (
              <button
                key={discipline}
                type="button"
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  activeDiscipline === discipline
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
                onClick={() => handleDisciplineChange(discipline)}
              >
                {disciplineLabels[discipline]}
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:w-56">
            <button
              type="button"
              className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
              onClick={() => setIsPaused((current) => !current)}
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
              onClick={handleResetSimulation}
            >
              Reset
            </button>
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

      <section className="grid gap-6 xl:grid-cols-[minmax(0,60fr)_minmax(0,40fr)]">
        <RunnerTable
          runners={filteredRunners}
          selectedRunnerId={selectedRunner?.id ?? null}
          onSelectRunner={setSelectedRunnerId}
          sortMode={sortMode}
          onSortModeChange={setSortMode}
        />
        <RunnerMapPanel
          runners={filteredRunners}
          routes={visibleRoutes}
          selectedRunnerId={selectedRunner?.id ?? null}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Route snapshot</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {visibleRoutes.map((route) => `${route.name}: ${route.distance}, ${route.ascent} ascent`).join(" / ")}
          </p>
        </div>
        <LiveFeed items={visibleFeedItems} />
      </section>
    </main>
  );
}
