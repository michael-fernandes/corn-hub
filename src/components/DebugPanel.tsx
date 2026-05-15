import type { DebugEntry } from "../lib/types";

interface Props {
  entries: DebugEntry[];
  onClear: () => void;
  onCopied: (msg: string, kind: "success" | "error") => void;
}

export function DebugPanel({ entries, onClear, onCopied }: Props) {
  if (entries.length === 0) return null;

  const handleCopy = () => {
    const txt = entries
      .map((e) => {
        const lines = [`[${e.ts.toISOString()}] ${e.volcano || ""}`, `Message: ${e.message}`];
        if (e.url) lines.push(`URL: ${e.url}`);
        if (e.status) lines.push(`HTTP: ${e.status}`);
        if (e.source) lines.push(`Source: ${e.source}`);
        if (e.body) lines.push(`Body: ${e.body}`);
        if (e.stack) lines.push(`Stack:\n${e.stack}`);
        return lines.join("\n");
      })
      .join("\n\n---\n\n");
    navigator.clipboard.writeText(txt).then(
      () => onCopied("Debug log copied to clipboard", "success"),
      (err) => onCopied("Copy failed: " + err.message, "error"),
    );
  };

  return (
    <div className="debug-panel">
      <div className="debug-panel-header">
        <span>
          ⚠ Debug Log · {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </span>
        <span>
          <button onClick={handleCopy}>Copy</button>
          <button onClick={onClear}>Clear</button>
        </span>
      </div>
      {entries
        .slice()
        .reverse()
        .map((entry, i) => {
          const tStr = entry.ts.toLocaleTimeString();
          const detailBits: string[] = [];
          if (entry.url) detailBits.push(`URL: ${entry.url}`);
          if (entry.status) detailBits.push(`HTTP ${entry.status}`);
          if (entry.source) detailBits.push(`Source: ${entry.source}`);
          if (entry.body) detailBits.push(`Body: ${entry.body}`);
          return (
            <div className="debug-entry" key={i}>
              <div className="debug-entry-head">
                <span>{tStr}</span>
                <span>{entry.volcano || "(unknown)"}</span>
              </div>
              <div className="debug-entry-msg">{entry.message || "(no message)"}</div>
              {detailBits.length > 0 && (
                <div className="debug-entry-detail">
                  {detailBits.map((b, j) => (
                    <div key={j}>{b}</div>
                  ))}
                </div>
              )}
              {entry.stack && <div className="debug-entry-stack">{entry.stack}</div>}
            </div>
          );
        })}
    </div>
  );
}
