import { fmtTime } from "./format";
import { hourKey } from "./nws";
import { sunTimes } from "./sun";
import type {
  Aspect,
  CorrectedSample,
  HourlySample,
  RawSample,
  Route,
  RouteAnalysis,
  RouteScore,
  Volcano,
} from "./types";

const ASPECT_SOLAR_OFFSET: Record<Aspect, number> = {
  NE: 0.0,
  E: 0.5,
  SE: 1.5,
  S: 3.0,
  SW: 5.0,
  W: 6.5,
  NW: 7.5,
  N: 10.0,
};

export function correctForPeak(
  gridElevFt: number,
  peakElevFt: number,
  raw: RawSample,
): CorrectedSample {
  const delta = peakElevFt - gridElevFt;
  const lapseF = (delta / 1000) * 3.5;
  const exposureBoost = Math.min(2.0, 1 + (0.5 * Math.max(0, delta)) / 5000);
  return {
    tempF: raw.tempF == null ? null : raw.tempF - lapseF,
    skyPct: raw.skyPct,
    windMph: raw.windMph == null ? null : raw.windMph * exposureBoost,
    gustMph: raw.gustMph == null ? null : raw.gustMph * exposureBoost,
    windDir: raw.windDir,
    popPct: raw.popPct,
    qpfMm: raw.qpfMm,
    trailheadTempF: raw.tempF,
  };
}

function solarGainF(
  aspect: Aspect,
  hoursAfterSunrise: number | null,
  cloudPct: number | null,
): number {
  if (hoursAfterSunrise == null || hoursAfterSunrise < 0) return 0;
  const aspectOffset = ASPECT_SOLAR_OFFSET[aspect] ?? 3.0;
  const isNortherly = aspect === "N" || aspect === "NE" || aspect === "NW";
  const width = isNortherly ? 1.5 : 3.5;
  const x = (hoursAfterSunrise - aspectOffset) / width;
  const bell = Math.exp(-x * x);
  const maxGain = aspect === "N" ? 4 : aspect === "NE" || aspect === "NW" ? 7 : 14;
  const cloudFactor = Math.max(0, 1 - ((cloudPct ?? 0) / 100) * 0.85);
  return bell * maxGain * cloudFactor;
}

function effectiveSurfaceTempF(
  airTempF: number,
  aspect: Aspect,
  hoursAfterSunrise: number,
  cloudPct: number | null,
): number {
  return airTempF + solarGainF(aspect, hoursAfterSunrise, cloudPct);
}

export function analyzeRouteDay(
  volcano: Volcano,
  route: Route,
  dateLocal: Date,
  hourly: Map<string, RawSample>,
  gridElev: number,
): RouteAnalysis | null {
  const aspect = route.aspect;

  const { sunrise, sunset } = sunTimes(dateLocal, volcano.lat, volcano.lon);
  if (!sunrise || !sunset) return null;

  const dayStart = new Date(dateLocal);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dateLocal);
  dayEnd.setHours(23, 59, 59, 999);

  let froze = false;
  let coldestNightF = Infinity;
  for (let t = dayStart.getTime(); t < sunrise.getTime(); t += 3600 * 1000) {
    const sample = hourly.get(hourKey(new Date(t)));
    if (!sample) continue;
    const corrected = correctForPeak(gridElev, volcano.elev, sample);
    if (corrected.tempF != null) {
      coldestNightF = Math.min(coldestNightF, corrected.tempF);
      if (corrected.tempF < 28) froze = true;
    }
  }

  const samples: HourlySample[] = [];
  for (let t = sunrise.getTime(); t < dayEnd.getTime(); t += 3600 * 1000) {
    const d = new Date(t);
    const sample = hourly.get(hourKey(d));
    if (!sample) continue;
    const corr = correctForPeak(gridElev, volcano.elev, sample);
    const hAfterSr = (t - sunrise.getTime()) / 3600 / 1000;
    const surfT =
      corr.tempF == null ? null : effectiveSurfaceTempF(corr.tempF, aspect, hAfterSr, corr.skyPct);
    samples.push({
      time: d,
      hAfterSr,
      airTempF: corr.tempF,
      surfaceTempF: surfT,
      cloudPct: corr.skyPct,
      windMph: corr.windMph,
      gustMph: corr.gustMph,
      windDir: corr.windDir,
      popPct: corr.popPct,
      qpfMm: corr.qpfMm,
      trailheadTempF: corr.trailheadTempF,
    });
  }

  let openIdx = -1;
  let closeIdx = -1;
  let peakIdx = -1;
  let bestDistFrom34 = Infinity;
  samples.forEach((s, i) => {
    if (s.surfaceTempF == null) return;
    if (s.surfaceTempF >= 32 && s.surfaceTempF <= 40) {
      if (openIdx < 0) openIdx = i;
      closeIdx = i;
      const dist = Math.abs(s.surfaceTempF - 34);
      if (dist < bestDistFrom34) {
        bestDistFrom34 = dist;
        peakIdx = i;
      }
    }
  });

  if (samples.length === 0) return null;

  return {
    aspect,
    froze,
    coldestNightF: coldestNightF === Infinity ? null : coldestNightF,
    sunrise,
    sunset,
    samples,
    openIdx,
    peakIdx,
    closeIdx,
  };
}

function subScoreWind(mph: number | null): number {
  if (mph == null) return 0.5;
  if (mph < 10) return 1;
  if (mph < 50) return Math.max(0, 1 - Math.pow((mph - 10) / 40, 1.4));
  return 0;
}
function subScoreCloud(pct: number | null): number {
  if (pct == null) return 0.5;
  return Math.max(0, 1 - pct / 100);
}
function subScorePrecip(popPct: number | null, qpfMm: number | null): number {
  const pop = popPct ?? 0;
  const qpf = qpfMm ?? 0;
  if (qpf > 0.5) return 0;
  if (qpf > 0.1) return 0.2;
  if (pop < 15) return 1;
  if (pop < 80) return Math.max(0, 1 - Math.pow((pop - 15) / 65, 1.2));
  return 0;
}
function subScoreCorn(surfT: number | null): number {
  if (surfT == null) return 0;
  return Math.exp(-0.5 * Math.pow((surfT - 34) / 4, 2));
}

export function scoreRoute(analysis: RouteAnalysis | null): RouteScore {
  if (!analysis) return { score: 0, verdict: "no", reasons: ["No forecast data"] };
  const reasons: string[] = [];

  const freezeFactor = analysis.froze ? 1.0 : 0.1;
  if (!analysis.froze) {
    reasons.push(`No overnight freeze (low ${analysis.coldestNightF?.toFixed(0) ?? "?"}°F) — mash`);
  }

  if (analysis.openIdx < 0) {
    let best: HourlySample | null = null;
    for (const s of analysis.samples) {
      if (
        s.surfaceTempF != null &&
        (best == null || Math.abs(s.surfaceTempF - 34) < Math.abs((best.surfaceTempF as number) - 34))
      ) {
        best = s;
      }
    }
    if (best && best.surfaceTempF != null) {
      const c = subScoreCorn(best.surfaceTempF);
      const sk = subScoreCloud(best.cloudPct);
      const w = subScoreWind(best.windMph);
      const p = subScorePrecip(best.popPct, best.qpfMm);
      const cond = sk * w * p;
      const sc = 100 * c * Math.pow(cond, 0.6) * freezeFactor * 0.4;
      reasons.push(
        `Never reaches corn temp on ${analysis.aspect} (best ${best.surfaceTempF.toFixed(0)}°F)`,
      );
      return { score: sc, verdict: sc >= 45 ? "maybe" : "no", reasons };
    }
    return { score: 5, verdict: "no", reasons: [...reasons, "No usable surface temp"] };
  }

  const peak = analysis.samples[analysis.peakIdx];
  const cornS = subScoreCorn(peak.surfaceTempF);
  const cloudS = subScoreCloud(peak.cloudPct);
  const windS = subScoreWind(peak.windMph);
  const precipS = subScorePrecip(peak.popPct, peak.qpfMm);
  const conditions = cloudS * windS * precipS;

  const windowHrs = analysis.closeIdx - analysis.openIdx + 1;
  const windowFactor = windowHrs >= 1.5 ? 1.0 : Math.max(0.4, windowHrs / 1.5);

  const score = 100 * cornS * Math.pow(conditions, 0.6) * freezeFactor * windowFactor;

  const cloud = peak.cloudPct ?? 50;
  const wind = peak.windMph ?? 30;
  const pop = peak.popPct ?? 0;
  const qpf = peak.qpfMm ?? 0;

  if (qpf > 0.1) reasons.push(`Precipitation ${qpf.toFixed(1)}mm at ski hour`);
  else if (pop > 50) reasons.push(`${pop.toFixed(0)}% chance of precip`);
  if (wind > 35) reasons.push(`Punishing wind ${wind.toFixed(0)} mph`);
  else if (wind > 25) reasons.push(`Stiff wind ${wind.toFixed(0)} mph`);
  else if (wind < 12) reasons.push(`Calm — ${wind.toFixed(0)} mph`);
  if (cloud > 70) reasons.push(`${cloud.toFixed(0)}% cloud — corn won't form well`);
  else if (cloud < 25) reasons.push(`Clear skies (${cloud.toFixed(0)}% cloud)`);
  if (peak.surfaceTempF != null) {
    reasons.push(`Corn peak ${peak.surfaceTempF.toFixed(0)}°F surface @ ${fmtTime(peak.time)}`);
  }
  reasons.push(`Window ${windowHrs}h on ${analysis.aspect}`);

  let verdict: RouteScore["verdict"];
  if (score >= 70) verdict = "go";
  else if (score >= 40) verdict = "maybe";
  else verdict = "no";

  return { score, verdict, reasons };
}
