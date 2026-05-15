import { fmtTime } from "../lib/format";
import type { ScoredRoute, VolcanoResult } from "../lib/types";
import { WindArrow } from "./WindArrow";

function scoreClass(sc: number) {
  return sc >= 70 ? "good" : sc >= 40 ? "mid" : "bad";
}

function verdictText(v: ScoredRoute["score"]["verdict"]) {
  return v === "go" ? "GO" : v === "maybe" ? "MAYBE" : "SKIP";
}

interface Props {
  result: VolcanoResult;
  selected: ScoredRoute;
}

export function RouteDetail({ result, selected }: Props) {
  const a = selected.analysis;
  if (!a || !a.samples || a.samples.length === 0) {
    return (
      <>
        <div className="acc-section-label">{selected.route.name} · No Forecast Available</div>
        <div className="notes" style={{ marginTop: 0 }}>
          <strong>No NWS forecast data for this date and location.</strong> NWS gridpoint
          forecasts typically extend ~7 days out. If you picked a date further out than that, try
          a closer date. If the date is within range and you still see this, the gridpoint may
          have a coverage gap.
        </div>
      </>
    );
  }

  const samples = a.samples;
  const dayStart = new Date(samples[0].time);
  dayStart.setHours(4, 0, 0, 0);
  const dayEnd = new Date(samples[0].time);
  dayEnd.setHours(16, 0, 0, 0);

  const visibleRows = samples.filter((s) => s.time >= dayStart && s.time <= dayEnd);

  return (
    <>
      <div className="acc-section-label">{selected.route.name} · The Plan</div>
      <div className="detail" style={{ marginTop: 0 }}>
        <div className="panel">
          <h3>Timing</h3>
          <div className="plan-row">
            <div className="plan-label">Verdict</div>
            <div className="plan-value">
              <span className={`verdict ${selected.score.verdict}`}>
                {verdictText(selected.score.verdict)}
              </span>{" "}
              · score {selected.score.score.toFixed(0)}/100
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Trailhead start</div>
            <div className="plan-value">
              <span className="big">{fmtTime(selected.startTime)}</span>
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Summit by</div>
            <div className="plan-value">{fmtTime(selected.summitTime)}</div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Ski the top</div>
            <div className="plan-value">
              <span className="big">{fmtTime(selected.skiTime)}</span>
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Ascent time</div>
            <div className="plan-value">
              {selected.ascentH.toFixed(1)} h · {(selected.route.top - selected.route.th).toLocaleString()} vert
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Corn window</div>
            <div className="plan-value">
              {a.openIdx >= 0
                ? `${fmtTime(a.samples[a.openIdx].time)} → ${fmtTime(a.samples[a.closeIdx].time)}`
                : "— none —"}
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Sunrise · Sunset</div>
            <div className="plan-value">
              {fmtTime(a.sunrise)} · {fmtTime(a.sunset)}
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Aspect</div>
            <div className="plan-value">
              <span className="aspect-badge">{a.aspect}</span>
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Overnight low</div>
            <div className="plan-value">
              {a.coldestNightF != null ? `${a.coldestNightF.toFixed(0)}°F` : "—"} ·{" "}
              {a.froze ? "froze ✓" : "no freeze ✗"}
            </div>
          </div>
          <div className="plan-row">
            <div className="plan-label">Trailhead</div>
            <div className="plan-value">{selected.route.th.toLocaleString()} ft</div>
          </div>
        </div>

        <div className="panel">
          <h3>Hourly @ Summit</h3>
          <table className="hourly">
            <thead>
              <tr>
                <th>Time</th>
                <th>Air</th>
                <th>Surf</th>
                <th>Cloud</th>
                <th>Wind</th>
                <th>Gust</th>
                <th>Precip</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((s) => {
                const idx = samples.indexOf(s);
                const isCorn = a.openIdx >= 0 && idx >= a.openIdx && idx <= a.closeIdx;
                const tempClass =
                  s.airTempF == null ? "" : s.airTempF < 32 ? "temp-cold" : s.airTempF > 45 ? "temp-warm" : "";
                let precip: React.ReactNode = "—";
                if (s.qpfMm != null && s.qpfMm > 0.05) {
                  precip = (
                    <span style={{ color: "var(--rust)", fontWeight: 700 }}>{s.qpfMm.toFixed(1)}mm</span>
                  );
                } else if (s.popPct != null && s.popPct >= 20) {
                  precip = `${s.popPct.toFixed(0)}%`;
                }
                return (
                  <tr key={s.time.toISOString()} className={isCorn ? "corn" : ""}>
                    <td>{fmtTime(s.time)}</td>
                    <td className={tempClass}>{s.airTempF == null ? "—" : `${s.airTempF.toFixed(0)}°`}</td>
                    <td>{s.surfaceTempF == null ? "—" : `${s.surfaceTempF.toFixed(0)}°`}</td>
                    <td>{s.cloudPct == null ? "—" : `${s.cloudPct.toFixed(0)}%`}</td>
                    <td>
                      {s.windMph == null ? (
                        "—"
                      ) : (
                        <>
                          <WindArrow deg={s.windDir} />
                          {s.windMph.toFixed(0)}
                        </>
                      )}
                    </td>
                    <td>{s.gustMph == null ? "—" : s.gustMph.toFixed(0)}</td>
                    <td>{precip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div
            style={{
              fontSize: 10,
              color: "var(--contour)",
              marginTop: 10,
              letterSpacing: ".1em",
              textTransform: "uppercase",
            }}
          >
            Highlighted rows = corn window · Surf = air + solar gain on {a.aspect}
          </div>
        </div>
      </div>

      <div className="notes" style={{ marginTop: 18 }}>
        <strong>Reasoning:</strong> {selected.score.reasons.join(" · ")}.
        <br />
        <strong>Caveats:</strong> Temperatures corrected from NWS gridpoint (
        {result.gridElevFt?.toFixed(0)} ft) to summit ({result.volcano.elev.toLocaleString()} ft)
        at 3.5°F/1000ft. Wind multiplied for summit exposure. Surface temp = air + modeled solar
        gain. <em>Always check NWAC avalanche forecast before committing.</em>
      </div>
    </>
  );
}

export { scoreClass, verdictText };
