import { fmtTime } from "../lib/format";
import type { VolcanoResult } from "../lib/types";
import { RouteDetail, scoreClass, verdictText } from "./RouteDetail";

interface Props {
  result: VolcanoResult;
  rank: number;
  isOpen: boolean;
  selectedRouteIdx: number;
  onToggle: () => void;
  onSelectRoute: (idx: number) => void;
}

export function VolcanoRow({ result, rank, isOpen, selectedRouteIdx, onToggle, onSelectRoute }: Props) {
  const sc = result.score.score;
  const headClass = scoreClass(sc);

  const routes = result.allRoutes || [];
  let nGo = 0, nMaybe = 0, nNo = 0;
  for (const rt of routes) {
    const v = rt.score.verdict;
    if (v === "go") nGo++;
    else if (v === "maybe") nMaybe++;
    else nNo++;
  }

  const skiTime = result.best?.skiTime;

  return (
    <div className={`acc-item ${isOpen ? "open" : ""}`}>
      <div className="acc-header" onClick={onToggle}>
        <div className="rank-num">{String(rank).padStart(2, "0")}</div>
        <div>
          <div className="peak-name">{result.volcano.name}</div>
          <div className="meta-line">
            {result.volcano.elev.toLocaleString()} ft
            {routes.length > 0 && ` · ${routes.length} routes `}
            {(nGo > 0 || nMaybe > 0 || nNo > 0) && (
              <span className="route-tally">
                {nGo > 0 && <span className="tally-chip go">{nGo} GO</span>}
                {nMaybe > 0 && <span className="tally-chip maybe">{nMaybe} MAYBE</span>}
                {nNo > 0 && <span className="tally-chip no">{nNo} SKIP</span>}
              </span>
            )}
          </div>
        </div>
        <div className="acc-score">
          <div className={`acc-score-num ${headClass}`}>{sc.toFixed(0)}</div>
        </div>
        <div className="acc-ski-time">{skiTime ? `Ski ${fmtTime(skiTime)}` : "—"}</div>
        <div className="acc-caret-cell">
          <span className="caret">›</span>
        </div>
      </div>

      <div className="acc-body">
        {isOpen && <AccordionBody result={result} selectedRouteIdx={selectedRouteIdx} onSelectRoute={onSelectRoute} />}
      </div>
    </div>
  );
}

function AccordionBody({
  result,
  selectedRouteIdx,
  onSelectRoute,
}: {
  result: VolcanoResult;
  selectedRouteIdx: number;
  onSelectRoute: (idx: number) => void;
}) {
  if (result.error) {
    return (
      <div className="notes" style={{ marginTop: 14 }}>
        <strong>Error fetching forecast:</strong> {result.error}
      </div>
    );
  }
  const routes = result.allRoutes;
  if (!routes || routes.length === 0) {
    return <div className="notes" style={{ marginTop: 14 }}>No routes defined.</div>;
  }

  const selected = routes[selectedRouteIdx] || routes[0];

  return (
    <>
      <div className="acc-section-label">Routes ranked</div>
      {routes.map((rt, ridx) => {
        const sc = rt.score.score;
        const cls = scoreClass(sc);
        const isSelected = ridx === selectedRouteIdx;
        return (
          <div
            className={`route-row ${isSelected ? "selected" : ""}`}
            key={`${rt.route.name}-${ridx}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRoute(ridx);
            }}
          >
            <div>
              <div className="route-name">{rt.route.name}</div>
              <div className="route-sub">
                {(rt.route.top - rt.route.th).toLocaleString()} vert · TH {rt.route.th.toLocaleString()} ft · {rt.ascentH.toFixed(1)}h up
              </div>
            </div>
            <div className="route-score-cell">
              <div className={`route-score-num ${cls}`}>{sc.toFixed(0)}</div>
              <div className="mini-bar">
                <div className={`mini-bar-fill ${cls}`} style={{ width: `${Math.max(0, Math.min(100, sc))}%` }} />
              </div>
            </div>
            <div>
              <span className={`verdict ${rt.score.verdict}`}>{verdictText(rt.score.verdict)}</span>
            </div>
            <div className="route-start">{rt.startTime ? `Start ${fmtTime(rt.startTime)}` : "—"}</div>
            <div>
              <span className="aspect-badge">{rt.route.aspect}</span>
            </div>
          </div>
        );
      })}

      <RouteDetail result={result} selected={selected} />
    </>
  );
}
