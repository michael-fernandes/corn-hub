import { fmtDate } from "../lib/format";
import type { VolcanoResult } from "../lib/types";
import { VolcanoRow } from "./VolcanoRow";

interface Props {
  results: VolcanoResult[];
  targetDate: string;
  openVolcanoIdx: number;
  selectedRouteIdx: number;
  onToggleVolcano: (idx: number) => void;
  onSelectRoute: (idx: number) => void;
}

export function ResultsList({
  results,
  targetDate,
  openVolcanoIdx,
  selectedRouteIdx,
  onToggleVolcano,
  onSelectRoute,
}: Props) {
  if (!results.length) {
    return <div className="empty-state">Set a date and run analysis to see ranked volcanoes.</div>;
  }

  const dateLabel = targetDate ? fmtDate(new Date(targetDate + "T12:00:00")) : "—";

  return (
    <>
      <div className="section-title">
        <span className="num">§ 01</span>
        <span>Ranking · {dateLabel}</span>
      </div>
      <div className="accordion">
        {results.map((r, i) => (
          <VolcanoRow
            key={r.volcano.name}
            result={r}
            rank={i + 1}
            isOpen={i === openVolcanoIdx}
            selectedRouteIdx={selectedRouteIdx}
            onToggle={() => onToggleVolcano(i)}
            onSelectRoute={onSelectRoute}
          />
        ))}
      </div>
    </>
  );
}
