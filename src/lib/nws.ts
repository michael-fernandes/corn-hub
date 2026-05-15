import { NwsError, type GridpointInfo, type HourlyMap, type RawSample } from "./types";

const USER_AGENT = "(cascade-corn-planner, ski-planning-tool)";

const gridpointCache = new Map<string, GridpointInfo>();

export async function nwsFetch<T = unknown>(url: string): Promise<T> {
  let resp: Response;
  try {
    resp = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/geo+json" },
    });
  } catch (netErr) {
    throw new NwsError(`Network error contacting ${url}: ${(netErr as Error).message}`, {
      url,
      cause: netErr,
    });
  }

  let bodyText = "";
  try {
    bodyText = await resp.text();
  } catch {
    // ignore
  }

  if (!resp.ok) {
    let detail = bodyText;
    try {
      const j = JSON.parse(bodyText);
      detail = j.detail || j.title || bodyText;
    } catch {
      // keep raw body
    }
    throw new NwsError(
      `NWS ${resp.status} ${resp.statusText} @ ${url} :: ${detail.slice(0, 300)}`,
      { url, status: resp.status, body: bodyText },
    );
  }

  try {
    return JSON.parse(bodyText) as T;
  } catch (parseErr) {
    throw new NwsError(
      `NWS returned non-JSON from ${url}: ${(parseErr as Error).message} :: body starts with "${bodyText.slice(0, 120)}"`,
      { url, body: bodyText },
    );
  }
}

interface PointsResp {
  properties?: {
    gridId: string;
    gridX: number;
    gridY: number;
    forecastGridData: string;
  };
}

export async function getGridpointInfo(lat: number, lon: number): Promise<GridpointInfo> {
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const cached = gridpointCache.get(key);
  if (cached) return cached;

  const url = `https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`;
  const j = await nwsFetch<PointsResp>(url);
  const p = j.properties;
  if (!p || !p.forecastGridData) {
    throw new NwsError(
      `NWS /points response missing properties.forecastGridData. Keys: ${Object.keys(j.properties ?? {}).join(",") || "(no properties)"}`,
      { url },
    );
  }
  const info: GridpointInfo = {
    gridId: p.gridId,
    gridX: p.gridX,
    gridY: p.gridY,
    forecastGridDataUrl: p.forecastGridData,
  };
  gridpointCache.set(key, info);
  return info;
}

interface SeriesValue {
  validTime: string;
  value: number | null;
}
interface GridSeries {
  values: SeriesValue[];
}
export interface GridForecast {
  properties: {
    elevation?: { value: number };
    temperature?: GridSeries;
    skyCover?: GridSeries;
    windSpeed?: GridSeries;
    windGust?: GridSeries;
    windDirection?: GridSeries;
    probabilityOfPrecipitation?: GridSeries;
    quantitativePrecipitation?: GridSeries;
  };
}

export async function getGridForecast(gridUrl: string): Promise<GridForecast> {
  const j = await nwsFetch<GridForecast>(gridUrl);
  if (!j.properties) {
    throw new NwsError(`NWS gridpoint response missing properties for ${gridUrl}`, { url: gridUrl });
  }
  return j;
}

function parseDuration(s: string): number {
  const m = s.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/);
  if (!m) return 1;
  const d = parseInt(m[1] || "0", 10);
  const h = parseInt(m[2] || "0", 10);
  const mn = parseInt(m[3] || "0", 10);
  return Math.max(1, d * 24 + h + (mn > 0 ? 1 : 0));
}

export function hourKey(d: Date | number): string {
  const x = new Date(d);
  x.setUTCMinutes(0, 0, 0);
  return x.toISOString();
}

function expandSeries(
  series: GridSeries | undefined,
  converter: (v: number) => number = (v) => v,
): Map<string, number | null> {
  const out = new Map<string, number | null>();
  if (!series || !series.values) return out;
  for (const v of series.values) {
    const [startStr, durStr] = v.validTime.split("/");
    const start = new Date(startStr);
    const hours = parseDuration(durStr);
    const value = v.value == null ? null : converter(v.value);
    for (let h = 0; h < hours; h++) {
      const t = new Date(start.getTime() + h * 3600 * 1000);
      out.set(hourKey(t), value);
    }
  }
  return out;
}

export function buildHourlyMap(grid: GridForecast): HourlyMap {
  const tempC = expandSeries(grid.properties.temperature);
  const sky = expandSeries(grid.properties.skyCover);
  const windKph = expandSeries(grid.properties.windSpeed);
  const gustKph = expandSeries(grid.properties.windGust);
  const windDir = expandSeries(grid.properties.windDirection);
  const pop = expandSeries(grid.properties.probabilityOfPrecipitation);
  const qpfMm = expandSeries(grid.properties.quantitativePrecipitation);

  const allKeys = new Set<string>([...tempC.keys(), ...sky.keys(), ...windKph.keys()]);
  const out = new Map<string, RawSample>();
  for (const k of allKeys) {
    const t = tempC.get(k);
    const w = windKph.get(k);
    const g = gustKph.get(k);
    out.set(k, {
      tempF: t == null ? null : (t * 9) / 5 + 32,
      skyPct: sky.get(k) ?? null,
      windMph: w == null ? null : w * 0.621371,
      gustMph: g == null ? null : g * 0.621371,
      windDir: windDir.get(k) ?? null,
      popPct: pop.get(k) ?? null,
      qpfMm: qpfMm.get(k) ?? null,
    });
  }

  const elevMeters = grid.properties.elevation?.value ?? 0;
  const elevFt = elevMeters * 3.28084;

  return { hourly: out, gridElevFt: elevFt };
}
