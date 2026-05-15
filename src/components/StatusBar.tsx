import type { Status } from "../lib/types";

export function StatusBar({ status }: { status: Status }) {
  if (!status.text) return null;
  const cls = status.kind === "error" ? "status error" : status.kind === "success" ? "status success" : "status";
  const showSpinner = status.kind === "" || status.kind === "info";
  return (
    <div className={cls}>
      {showSpinner && <span className="spinner" />}
      <span>{status.text}</span>
    </div>
  );
}
