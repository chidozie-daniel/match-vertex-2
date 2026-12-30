import type { Metadata } from "next";
import { settlePickAction } from "@/app/admin/actions";
import { PickForm } from "@/components/admin/PickForm";
import { StatusPill } from "@/components/ui/StatusPill";
import { OddsChip } from "@/components/ui/OddsChip";
import { requireAdmin } from "@/lib/auth";
import { getAllPicks, getAudits } from "@/lib/data/store";

export const metadata: Metadata = { title: "Manage Picks" };

export default async function AdminPicksPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  await requireAdmin();
  const { edit } = await searchParams;
  const [allPicks, allAudits] = await Promise.all([getAllPicks(), getAudits()]);
  const picks = allPicks;
  const audits = allAudits.slice(0, 12);
  const editing = edit ? picks.find((p) => p.id === edit) : undefined;

  return (
    <div>
      <h1 className="display mt-3 text-5xl text-text">Manage picks</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Publish or edit selections and settle outcomes. Settling appends an
        immutable audit record and recomputes the public results ledger from
        settled picks only.
      </p>

      <section className="surface-card mt-10 p-6">
        <h2 className="font-display text-2xl text-text">
          {editing ? `Edit pick ${editing.id}` : "Create a pick"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Kickoff uses your local timezone and is stored as an absolute ISO
          instant. VIP tips are redacted server-side for non-members.
        </p>
        <div className="mt-6">
          <PickForm key={editing?.id ?? "new"} pick={editing} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mt-2 font-display text-2xl text-text">
          All picks ({picks.length})
        </h2>
        <div className="mt-5 space-y-4">
          {picks.map((pick) => (
            <div key={pick.id} className="surface-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-[0.12em] text-muted">
                      {pick.league}
                    </span>
                    {pick.isVIP && (
                      <span className="rounded-full bg-accent-dim px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-accent">
                        VIP
                      </span>
                    )}
                    {!pick.publishedAt && (
                      <span className="rounded-full bg-elevated px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.1em] text-muted">
                        Draft
                      </span>
                    )}
                    <StatusPill status={pick.status} />
                  </div>
                  <p className="mt-2 font-medium text-text">
                    {pick.homeTeam} v {pick.awayTeam}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {pick.market} · <span className="text-text">{pick.tip}</span>{" "}
                    <OddsChip odds={pick.odds} /> · Confidence {pick.confidence}%
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted tabular">
                    {new Date(pick.kickoffAt).toLocaleString("en-GB")} · {pick.id}
                  </p>
                  {pick.resultNote && (
                    <p className="mt-1 text-xs text-muted">
                      Note: {pick.resultNote}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`/admin/picks?edit=${pick.id}`}
                    className="btn btn-ghost !px-3 !py-1.5 text-xs"
                  >
                    Edit
                  </a>
                  <form action={settlePickAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="pickId" value={pick.id} />
                    <select
                      name="status"
                      defaultValue={pick.status === "pending" ? "won" : pick.status}
                      aria-label={`Settlement for ${pick.homeTeam} v ${pick.awayTeam}`}
                      className="rounded-full border border-rule bg-ink px-3 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
                    >
                      <option value="won">Won</option>
                      <option value="lost">Lost</option>
                      <option value="void">Void</option>
                    </select>
                    <input
                      name="resultNote"
                      defaultValue={pick.resultNote ?? ""}
                      placeholder="Optional note"
                      className="w-36 rounded-full border border-rule bg-ink px-3 py-1.5 text-xs text-text placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary !px-3 !py-1.5 text-xs"
                    >
                      Settle
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mt-2 font-display text-2xl text-text">
          Recent settlements
        </h2>
        {audits.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No settlements recorded yet.</p>
        ) : (
          <div className="surface-card mt-4 overflow-x-auto">
            <table className="ledger-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Pick</th>
                  <th>Change</th>
                  <th>Admin</th>
                  <th>Settled at</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={a.id}>
                    <td className="font-mono text-xs">{a.pickId}</td>
                    <td className="text-sm">
                      {a.previousStatus} →{" "}
                      <span className="text-accent">{a.newStatus}</span>
                    </td>
                    <td className="font-mono text-xs text-muted">{a.adminId}</td>
                    <td className="font-mono text-xs text-muted tabular">
                      {new Date(a.settledAt).toLocaleString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
