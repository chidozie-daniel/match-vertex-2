"use client";

import { useSyncExternalStore } from "react";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [
    String(h).padStart(2, "0"),
    String(m).padStart(2, "0"),
    String(s).padStart(2, "0"),
  ] as const;
}

function subscribe(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function getClientSnapshot() {
  return Date.now();
}

function getServerSnapshot() {
  return null;
}

/** Timezone-correct: kickoff is an absolute ISO instant, rendered in the viewer's local time. */
export function Countdown({ targetIso }: { targetIso: string }) {
  const now = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const target = new Date(targetIso).getTime();
  const [h, m, s] = now === null ? ["--", "--", "--"] : parts(target - now);
  const started = now !== null && target <= now;

  return (
    <div className="inline-flex items-center gap-2 font-mono text-sm tabular">
      {started ? (
        <span className="text-accent">Live / kicked off</span>
      ) : (
        <>
          <span className="rounded-md bg-elevated px-2 py-1 text-text">{h}</span>
          <span className="text-muted">:</span>
          <span className="rounded-md bg-elevated px-2 py-1 text-text">{m}</span>
          <span className="text-muted">:</span>
          <span className="rounded-md bg-elevated px-2 py-1 text-text">{s}</span>
        </>
      )}
    </div>
  );
}
