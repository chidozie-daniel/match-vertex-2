import type { Metadata } from "next";
import { ResultsExplorer } from "@/components/picks/ResultsExplorer";
import { Reveal } from "@/components/ui/Reveal";
import { cachedSettledPicks } from "@/lib/data/queries";
import { computeTrackRecord } from "@/lib/track-record";
import type { PublicPickView } from "@/lib/types";

export const metadata: Metadata = {
  title: "Results",
  description:
    "Verifiable Match Vertex track record computed from settled predictions.",
};

export default async function ResultsPage() {
  const settled = await cachedSettledPicks();
  const record = computeTrackRecord(settled);
  const rows: PublicPickView[] = settled.map((p) => ({
    ...p,
    locked: false,
  }));

  return (
    <div className="section-pad">
      <div className="container-mv">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">
            Track record
          </h1>
          <p className="mt-3 max-w-2xl text-muted">{record.rules}</p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Wins", value: record.wins },
            { label: "Losses", value: record.losses },
            { label: "Voids", value: record.voids },
            { label: "Settled", value: record.settled },
            {
              label: "Yield",
              value: `${record.yieldPct > 0 ? "+" : ""}${record.yieldPct}%`,
            },
          ].map((stat) => (
            <div key={stat.label} className="surface-card p-5">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                {stat.label}
              </p>
              <p className="mt-2 font-mono text-3xl tabular text-accent">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <h2 className="font-display text-2xl text-text">Settled archive</h2>
          <p className="mt-1 text-sm text-muted">
            Every row below is a settled pick; figures above are computed from
            this same dataset.
          </p>
          <div className="mt-4">
            <ResultsExplorer settled={rows} />
          </div>
        </div>
      </div>
    </div>
  );
}
