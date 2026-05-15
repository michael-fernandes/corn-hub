interface Props {
  targetDate: string;
  rateSea: number;
  running: boolean;
  onDateChange: (s: string) => void;
  onRateChange: (n: number) => void;
  onRun: () => void;
}

export function Controls({ targetDate, rateSea, running, onDateChange, onRateChange, onRun }: Props) {
  return (
    <div className="controls">
      <div className="control">
        <label htmlFor="target-date">Target Date</label>
        <input
          type="date"
          id="target-date"
          value={targetDate}
          onChange={(e) => onDateChange(e.target.value)}
        />
      </div>
      <div className="control">
        <label htmlFor="climb-rate-sea">Climb Rate @ Sea Level (ft/hr)</label>
        <input
          type="number"
          id="climb-rate-sea"
          value={rateSea}
          step={50}
          onChange={(e) => onRateChange(parseFloat(e.target.value) || 1300)}
        />
        <div className="control-hint">−10% per 1k ft above 8k</div>
      </div>
      <div className="control">
        <button className="primary" disabled={running} onClick={onRun}>
          {running ? "Running…" : "Run Analysis"}
        </button>
      </div>
    </div>
  );
}
