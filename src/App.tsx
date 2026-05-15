import { useCallback, useMemo, useState } from "react";
import { Controls } from "./components/Controls";
import { DebugPanel } from "./components/DebugPanel";
import { Header } from "./components/Header";
import { ResultsList } from "./components/ResultsList";
import { StatusBar } from "./components/StatusBar";
import { useDebugLog } from "./hooks/useDebugLog";
import { isAllNoData, runAnalysisAll } from "./lib/analysis";
import type { Status, VolcanoResult } from "./lib/types";

function tomorrowISO(): string {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const yyyy = t.getFullYear();
  const mm = String(t.getMonth() + 1).padStart(2, "0");
  const dd = String(t.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function App() {
  const [targetDate, setTargetDate] = useState<string>(() => tomorrowISO());
  const [rateSea, setRateSea] = useState(1300);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<VolcanoResult[]>([]);
  const [openVolcanoIdx, setOpenVolcanoIdx] = useState(0);
  const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);
  const [status, setStatus] = useState<Status>({ text: "", kind: "" });

  const debug = useDebugLog();

  const handleRun = useCallback(async () => {
    if (!targetDate) {
      setStatus({ text: "Pick a date first", kind: "error" });
      return;
    }
    const date = new Date(targetDate + "T12:00:00");
    setRunning(true);
    setStatus({ text: "Fetching forecasts…", kind: "info" });

    try {
      const rs = await runAnalysisAll(date, rateSea, {
        onProgress: (msg) => setStatus({ text: msg, kind: "info" }),
        onError: (name, err) => debug.pushError(name, err),
      });
      setResults(rs);
      setOpenVolcanoIdx(0);
      setSelectedRouteIdx(0);

      if (isAllNoData(rs)) {
        setStatus({
          text: "No forecast data — date is likely past the NWS ~7-day horizon. Try a closer date.",
          kind: "error",
        });
      } else {
        setStatus({ text: `Analysis complete · ${rs.length} volcanoes scored`, kind: "success" });
        setTimeout(() => setStatus({ text: "", kind: "" }), 3500);
      }
    } catch (e) {
      const err = e as Error;
      debug.pushError("(top-level)", err);
      setStatus({ text: `Error: ${err.message}`, kind: "error" });
    } finally {
      setRunning(false);
    }
  }, [targetDate, rateSea, debug]);

  const handleToggleVolcano = useCallback((idx: number) => {
    setOpenVolcanoIdx((prev) => (prev === idx ? -1 : idx));
    setSelectedRouteIdx(0);
  }, []);

  const handleCopied = useCallback((msg: string, kind: "success" | "error") => {
    setStatus({ text: msg, kind });
    setTimeout(() => setStatus({ text: "", kind: "" }), 2500);
  }, []);

  const footer = useMemo(
    () => (
      <footer>
        <span>Data: api.weather.gov · NDFD 2.5km gridded forecast</span>
        <span>Verify avalanche forecast · NWAC.us</span>
        <span>This tool is a planning aid · not a substitute for judgment</span>
      </footer>
    ),
    [],
  );

  return (
    <div className="container">
      <Header />
      <Controls
        targetDate={targetDate}
        rateSea={rateSea}
        running={running}
        onDateChange={setTargetDate}
        onRateChange={setRateSea}
        onRun={handleRun}
      />
      <StatusBar status={status} />
      <DebugPanel entries={debug.entries} onClear={debug.clear} onCopied={handleCopied} />
      <ResultsList
        results={results}
        targetDate={targetDate}
        openVolcanoIdx={openVolcanoIdx}
        selectedRouteIdx={selectedRouteIdx}
        onToggleVolcano={handleToggleVolcano}
        onSelectRoute={setSelectedRouteIdx}
      />
      {footer}
    </div>
  );
}
