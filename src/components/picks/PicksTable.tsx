import Link from "next/link";
import { Lock } from "lucide-react";
import { OddsChip } from "@/components/ui/OddsChip";
import { StatusPill } from "@/components/ui/StatusPill";
import type { PublicPickView } from "@/lib/types";
import { cn } from "@/lib/utils";

function formatKickoff(iso: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    }),
    time: d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function PicksTable({
  picks,
  emptyMessage = "No predictions published for this view yet.",
}: {
  picks: PublicPickView[];
  emptyMessage?: string;
}) {
  if (picks.length === 0) {
    return (
      <div className="surface-card px-6 py-12 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="surface-card overflow-x-auto">
      <table className="ledger-table min-w-[760px]">
        <thead>
          <tr>
            <th>Date</th>
            <th>League</th>
            <th>Home</th>
            <th>Away</th>
            <th>Prediction</th>
            <th>Odds</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {picks.map((pick) => {
            const { date, time } = formatKickoff(pick.kickoffAt);
            return (
              <tr key={pick.id} className={cn(pick.locked && "opacity-90")}>
                <td>
                  <div className="tabular text-sm">{date}</div>
                  <div className="tabular text-xs text-muted">{time}</div>
                </td>
                <td className="text-muted">{pick.league}</td>
                <td className="font-medium">{pick.homeTeam}</td>
                <td className="font-medium">{pick.awayTeam}</td>
                <td>
                  {pick.locked ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-muted">
                        <Lock size={14} aria-hidden />
                        VIP locked
                      </span>
                      <Link
                        href="/vip"
                        className="text-xs font-medium text-accent underline-offset-2 hover:underline"
                      >
                        Unlock
                      </Link>
                    </div>
                  ) : (
                    <div>
                      <div className="font-medium">{pick.tip}</div>
                      <div className="text-xs text-muted">{pick.market}</div>
                    </div>
                  )}
                </td>
                <td>
                  {pick.locked ? (
                    <span className="text-muted">—</span>
                  ) : (
                    <OddsChip odds={pick.odds} />
                  )}
                </td>
                <td>
                  <StatusPill status={pick.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
