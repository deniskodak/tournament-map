export type RunnerStatus = "Live" | "Checkpoint" | "Paused" | "Finished";
export type Discipline = "running" | "cycling" | "kayaking";

export type Runner = {
  id: number;
  rank: number;
  name: string;
  team: string;
  discipline: Discipline;
  status: RunnerStatus;
  routeId: string;
  latitude: number;
  longitude: number;
  checkpoint: number;
  lastUpdated: string;
  speed: string;
  progress: number;
};

export type Tournament = {
  id: number;
  name: string;
  location: string;
  date: string;
  status: "Live" | "Upcoming" | "Finished";
  lastUpdated: string;
  checkpointCount: number;
};

export type FeedItem = {
  id: number;
  discipline: Discipline;
  title: string;
  detail: string;
  time: string;
  tone: "info" | "success" | "warning";
};

export type RaceRoute = {
  id: string;
  discipline: Discipline;
  name: string;
  distance: string;
  ascent: string;
  color: string;
  center: [number, number];
  zoom: number;
  checkpoints: Array<{
    name: string;
    position: [number, number];
  }>;
  coordinates: [number, number][];
};
