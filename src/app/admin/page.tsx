import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  getAllPicks,
  getAudits,
  getSubscriptionStats,
  listSettledPicks,
} from "@/lib/data/store";
import { computeTrackRecord } from "@/lib/track-record";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Overview" };

function labelForPick(id: string, picks: Awaited<ReturnType<typeof getAllPicks>>) {
  const pick = picks.find((p) => p.id === id);
  return pick ? `${pick.homeTeam} v ${pick.awayTeam}` : id;
}

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  const [stats, settled, audits, picks] = await Promise.all([
    getSubscriptionStats(),
    listSettledPicks(),
    getAudits(),
    getAllPicks(),
  ]);
  const record = computeTrackRecord(settled);

  const cards = [
    { label: "Active members", value: String(stats.activeCount), href: "/admin/subscriptions" },
    { label: "Active revenue", value: formatMoney(stats.revenue, stats.currency), href: "/admin/subscriptions" },
    { label: "Pending payments", value: String(stats.pendingCount), href: "/admin/subscriptions" },
    { label: "Settled picks", value: String(record.settled), href: "/admin/picks" },
    { label: "Yield (flat 1u)", value: `${record.yieldPct > 0 ? "+" : ""}${record.yieldPct}%`, href: "/admin/picks" },
  ];

  return (
    <div>
      <h1 className="display mt-3 text-5xl text-text">Admin overview</h1>
      <p className="mt-3 text-muted">
        Signed in as {admin.email || admin.contact}. Track record is computed only
        from settled picks — no manual counters.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="surface-card p-5 transition-colors hover:border-accent/40"
          >
            <p className="text-xs uppercase tracking-[0.14em] text-muted">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-3xl tabular text-accent">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="surface-card p-6">
          <h2 className="mt-2 font-display text-2xl text-text">Daily operations</h2>
          <div className="mt-5 grid gap-3">
            <Link href="/admin/picks" className="btn btn-primary justify-start">
              Publish or settle picks
            </Link>
            <Link href="/admin/subscriptions" className="btn btn-ghost justify-start">
              Review subscriptions
            </Link>
            <Link href="/admin/content" className="btn btn-ghost justify-start">
              Manage announcement
            </Link>
          </div>
        </section>

        <section className="surface-card p-6">
          <h2 className="mt-2 font-display text-2xl text-text">
            Recent settlements
          </h2>
          {audits.length === 0 ? (
            <p className="mt-5 text-sm text-muted">
              No settlement changes recorded yet. Settling a pick writes an
              append-only audit entry.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-rule text-sm">
              {audits.map((audit) => (
                <li key={audit.id} className="flex flex-wrap justify-between gap-2 py-3">
                  <span className="text-text">
                    {labelForPick(audit.pickId, picks)}{" "}
                    <span className="text-muted">
                      ({audit.previousStatus} → {audit.newStatus})
                    </span>
                  </span>
                  <span className="font-mono text-xs text-muted tabular">
                    {new Date(audit.settledAt).toLocaleString("en-GB")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
