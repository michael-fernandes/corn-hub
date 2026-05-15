export type Aspect = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export type Verdict = "go" | "maybe" | "no";

export interface Route {
  name: string;
  th: number;
  top: number;
  aspect: Aspect;
}

export interface Volcano {
  name: string;
  elev: number;
  lat: number;
  lon: number;
  routes: Route[];
}

export interface RawSample {
  tempF: number | null;
  skyPct: number | null;
  windMph: number | null;
  gustMph: number | null;
  windDir: number | null;
  popPct: number | null;
  qpfMm: number | null;
}

export interface CorrectedSample extends RawSample {
  trailheadTempF: number | null;
}

export interface HourlySample {
  time: Date;
  hAfterSr: number;
  airTempF: number | null;
  surfaceTempF: number | null;
  cloudPct: number | null;
  windMph: number | null;
  gustMph: number | null;
  windDir: number | null;
  popPct: number | null;
  qpfMm: number | null;
  trailheadTempF: number | null;
}

export interface RouteAnalysis {
  aspect: Aspect;
  froze: boolean;
  coldestNightF: number | null;
  sunrise: Date;
  sunset: Date;
  samples: HourlySample[];
  openIdx: number;
  peakIdx: number;
  closeIdx: number;
}

export interface RouteScore {
  score: number;
  verdict: Verdict;
  reasons: string[];
}

export interface ScoredRoute {
  route: Route;
  analysis: RouteAnalysis | null;
  score: RouteScore;
  ascentH: number;
  startTime: Date | null;
  summitTime: Date | null;
  skiTime: Date | null;
}

export interface VolcanoResult {
  volcano: Volcano;
  gridElevFt?: number;
  error?: string;
  score: RouteScore;
  allRoutes?: ScoredRoute[];
  best?: ScoredRoute;
}

export interface DebugEntry {
  ts: Date;
  volcano: string;
  message: string;
  stack?: string;
  url?: string;
  status?: number;
  body?: string;
  source?: string;
}

export type StatusKind = "" | "info" | "success" | "error";
export interface Status {
  text: string;
  kind: StatusKind;
}

export interface GridpointInfo {
  gridId: string;
  gridX: number;
  gridY: number;
  forecastGridDataUrl: string;
}

export interface HourlyMap {
  hourly: Map<string, RawSample>;
  gridElevFt: number;
}

export class NwsError extends Error {
  url?: string;
  status?: number;
  body?: string;
  constructor(message: string, init?: { url?: string; status?: number; body?: string; cause?: unknown }) {
    super(message);
    this.name = "NwsError";
    this.url = init?.url;
    this.status = init?.status;
    this.body = init?.body;
    if (init?.cause) (this as { cause?: unknown }).cause = init.cause;
  }
}
