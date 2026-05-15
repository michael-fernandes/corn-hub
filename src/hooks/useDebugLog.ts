import { useCallback, useEffect, useState } from "react";
import type { DebugEntry } from "../lib/types";

interface ErrorWithContext extends Error {
  url?: string;
  status?: number;
  body?: string;
}

export function useDebugLog() {
  const [entries, setEntries] = useState<DebugEntry[]>([]);

  const push = useCallback((entry: DebugEntry) => {
    setEntries((prev) => [...prev, entry]);
  }, []);

  const pushError = useCallback(
    (volcano: string, err: unknown) => {
      const e = err as ErrorWithContext;
      console.group(`❌ ${volcano}`);
      console.error("Message:", e.message);
      if (e.stack) console.error("Stack:", e.stack);
      if (e.url) console.error("URL:", e.url);
      if (e.status) console.error("HTTP:", e.status);
      if (e.body) console.error("Body:", e.body);
      console.groupEnd();
      push({
        ts: new Date(),
        volcano,
        message: e.message ?? String(err),
        stack: e.stack,
        url: e.url,
        status: e.status,
        body: e.body?.slice(0, 500),
      });
    },
    [push],
  );

  const clear = useCallback(() => setEntries([]), []);

  useEffect(() => {
    const onError = (ev: ErrorEvent) => {
      push({
        ts: new Date(),
        volcano: "(uncaught error)",
        message: ev.message,
        stack: ev.error?.stack,
        source: `${ev.filename}:${ev.lineno}:${ev.colno}`,
      });
    };
    const onRejection = (ev: PromiseRejectionEvent) => {
      const r = ev.reason as ErrorWithContext | undefined;
      push({
        ts: new Date(),
        volcano: "(unhandled promise)",
        message: r?.message ?? String(ev.reason),
        stack: r?.stack,
        url: r?.url,
        body: r?.body?.slice(0, 500),
      });
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [push]);

  return { entries, push, pushError, clear };
}
