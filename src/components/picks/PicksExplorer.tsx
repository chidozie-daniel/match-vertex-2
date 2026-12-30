"use client";

import { useMemo, useState } from "react";
import { PicksTable } from "@/components/picks/PicksTable";
import type { PickStatus, PublicPickView } from "@/lib/types";

type Range = "all" | "today";
type StatusFilter = "all" | PickStatus;

export function PicksExplorer({
  today,
  all,
}: {
  today: PublicPickView[];
  all: PublicPickView[];
}) {
  const [range, setRange] = useState<Range>("today");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [league, setLeague] = useState("all");

  const leagues = useMemo(
    () => Array.from(new Set(all.map((p) => p.league))).sort(),
    [all],
  );

  const filtered = useMemo(() => {
    const source = range === "today" ? today : all;
    return source.filter(
      (p) =>
        (status === "all" || p.status === status) &&
        (league === "all" || p.league === league),
    );
  }, [range, today, all, status, league]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full border border-rule bg-surface p-1" role="group" aria-label="Date range">
          {(["today", "all"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={
                range === r
                  ? "rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-ink"
                  : "rounded-full px-4 py-1.5 text-xs text-muted hover:text-text"
              }
            >
              {r === "today" ? "Today" : "All published"}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-muted">
          <span>Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="rounded-full border border-rule bg-surface px-3 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
            <option value="void">Void</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-muted">
          <span>League</span>
          <select
            value={league}
            onChange={(e) => setLeague(e.target.value)}
            className="rounded-full border border-rule bg-surface px-3 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
          >
            <option value="all">All leagues</option>
            {leagues.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>

        <span className="ml-auto font-mono text-xs text-muted tabular">
          {filtered.length} {filtered.length === 1 ? "pick" : "picks"}
        </span>
      </div>

      <div className="mt-5">
        <PicksTable
          picks={filtered}
          emptyMessage="No predictions match these filters. Try another date range, status or league."
        />
      </div>
    </div>
  );
}
