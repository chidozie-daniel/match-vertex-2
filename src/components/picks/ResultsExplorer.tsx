"use client";

import { useMemo, useState } from "react";
import { PicksTable } from "@/components/picks/PicksTable";
import type { PickStatus, PublicPickView } from "@/lib/types";

type StatusFilter = "all" | Exclude<PickStatus, "pending">;

export function ResultsExplorer({ settled }: { settled: PublicPickView[] }) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [month, setMonth] = useState("all");

  const months = useMemo(
    () =>
      Array.from(
        new Set(
          settled.map((p) =>
            (p.settledAt ?? p.kickoffAt).slice(0, 7),
          ),
        ),
      )
        .sort()
        .reverse(),
    [settled],
  );

  const filtered = useMemo(
    () =>
      settled.filter(
        (p) =>
          (status === "all" || p.status === status) &&
          (month === "all" ||
            (p.settledAt ?? p.kickoffAt).slice(0, 7) === month),
      ),
    [settled, status, month],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted">
          <span>Outcome</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="rounded-full border border-rule bg-surface px-3 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
          >
            <option value="all">All outcomes</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
            <option value="void">Void</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          <span>Month</span>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-full border border-rule bg-surface px-3 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
          >
            <option value="all">All months</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <span className="ml-auto font-mono text-xs text-muted tabular">
          {filtered.length} {filtered.length === 1 ? "row" : "rows"}
        </span>
      </div>
      <div className="mt-5">
        <PicksTable
          picks={filtered}
          emptyMessage="No settled picks match these filters."
        />
      </div>
    </div>
  );
}
