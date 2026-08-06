export type RunnerStatus = "Live" | "Checkpoint" | "Paused" | "Finished";

export type Runner = {
  id: number;
  name: string;
  team: string;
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
  title: string;
  detail: string;
  time: string;
  tone: "info" | "success" | "warning";
};

export type RaceRoute = {
  id: string;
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
