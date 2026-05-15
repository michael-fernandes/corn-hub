import { VOLCANOES } from "../volcanoes";
import { ascentHours } from "./ascent";
import { analyzeRouteDay, scoreRoute } from "./model";
import { buildHourlyMap, getGridForecast, getGridpointInfo } from "./nws";
import type { ScoredRoute, VolcanoResult } from "./types";

export interface AnalysisProgress {
  onProgress?: (msg: string) => void;
  onError?: (volcanoName: string, err: unknown) => void;
}

export async function runAnalysisAll(
  date: Date,
  rateSea: number,
  hooks: AnalysisProgress = {},
): Promise<VolcanoResult[]> {
  const results: VolcanoResult[] = [];

  for (let i = 0; i < VOLCANOES.length; i++) {
    const v = VOLCANOES[i];
    hooks.onProgress?.(`Fetching ${v.name} (${i + 1}/${VOLCANOES.length})…`);
    try {
      const pt = await getGridpointInfo(v.lat, v.lon);
      const grid = await getGridForecast(pt.forecastGridDataUrl);
      const { hourly, gridElevFt } = buildHourlyMap(grid);

      const allRoutes: ScoredRoute[] = v.routes.map((route) => {
        const analysis = analyzeRouteDay(v, route, date, hourly, gridElevFt);
        const scored = scoreRoute(analysis);
        const ascentH = ascentHours(route.th, route.top, rateSea);

        let routeStart: Date | null = null;
        let routeSummit: Date | null = null;
        let routeSki: Date | null = null;
        if (analysis && analysis.peakIdx >= 0) {
          const peakSample = analysis.samples[analysis.peakIdx];
          routeSki = peakSample.time;
          routeSummit = new Date(routeSki.getTime() - 30 * 60 * 1000);
          routeStart = new Date(routeSummit.getTime() - ascentH * 3600 * 1000);
        }

        return {
          route,
          analysis,
          score: scored,
          ascentH,
          startTime: routeStart,
          summitTime: routeSummit,
          skiTime: routeSki,
        };
      });

      allRoutes.sort((a, b) => b.score.score - a.score.score);

      const best = allRoutes[0];
      results.push({
        volcano: v,
        gridElevFt,
        score: best.score,
        allRoutes,
        best,
      });
    } catch (e) {
      const err = e as Error;
      hooks.onError?.(v.name, err);
      results.push({
        volcano: v,
        error: err.message,
        score: { score: 0, verdict: "no", reasons: ["Forecast fetch failed: " + err.message] },
      });
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  results.sort((a, b) => (b.score?.score || 0) - (a.score?.score || 0));
  return results;
}

export function isAllNoData(results: VolcanoResult[]): boolean {
  const totalRoutes = results.reduce((s, r) => s + (r.allRoutes?.length || 0), 0);
  const nullRoutes = results.reduce(
    (s, r) => s + (r.allRoutes?.filter((rt) => !rt.analysis).length || 0),
    0,
  );
  return totalRoutes > 0 && nullRoutes === totalRoutes;
}
