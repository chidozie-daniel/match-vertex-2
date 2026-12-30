import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, CheckCircle2, Clock } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { PicksTable } from "@/components/picks/PicksTable";
import { requireUser } from "@/lib/auth";
import { cachedTodayPicks } from "@/lib/data/queries";
import {
  getActiveSubscriptionForUser,
  getAllPlans,
  getSubscriptionsForUser,
  hasActiveSubscription,
} from "@/lib/data/store";
import { formatMoney } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Member Dashboard",
  description: "Your Match Vertex VIP plan status, unlocked picks and history.",
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ activated?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const { activated } = await searchParams;
  const entitled = user.role === "admin" || (await hasActiveSubscription(user.id));
  const subscriptions = await getSubscriptionsForUser(user.id);
  const active = await getActiveSubscriptionForUser(user.id);
  const plans = await getAllPlans();
  const planName = (planId: string) =>
    plans.find((p) => p.id === planId)?.name ?? planId;
  const picks = await cachedTodayPicks(entitled);

  return (
    <div className="section-pad">
      <div className="container-mv">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display mt-3 text-5xl text-text">Dashboard</h1>
            <p className="mt-3 text-muted">
              Signed in as <span className="text-text">{user.email || user.contact}</span>
              {user.role === "admin" && (
                <span className="ml-2 rounded-full bg-accent-dim px-2.5 py-0.5 text-xs font-medium text-accent">
                  Admin
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.role === "admin" && (
              <Link href="/admin" className="btn btn-ghost">
                <ShieldCheck size={16} aria-hidden />
                Admin console
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>

        {activated === "1" && (
          <div className="surface-card mt-8 flex items-center gap-3 border-accent/40 p-5 text-sm text-accent">
            <CheckCircle2 size={18} aria-hidden />
            Payment confirmed. Your VIP access is active — exclusive picks are
            unlocked below.
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="surface-card p-6">
            <p className="mt-3 font-display text-2xl text-text">
              {active ? planName(active.planId) : "No active plan"}
            </p>
            <p className="mt-2 text-sm text-muted">
              {active
                ? `Active until ${formatDate(active.endsAt)}`
                : user.role === "admin"
                  ? "Admin role grants full VIP access."
                  : "Choose a VIP package to unlock exclusive selections."}
            </p>
          </div>
          <div className="surface-card p-6">
            <p className="mt-3 flex items-center gap-2 font-display text-2xl text-text">
              {entitled ? (
                <>
                  <CheckCircle2 size={22} className="text-accent" aria-hidden />
                  Unlocked
                </>
              ) : (
                <>
                  <Lock size={22} className="text-muted" aria-hidden />
                  Locked
                </>
              )}
            </p>
            <p className="mt-2 text-sm text-muted">
              {entitled
                ? "Full VIP tips and markets are visible on-site."
                : "Public picks are open; VIP tips stay redacted server-side."}
            </p>
          </div>
          <div className="surface-card flex flex-col p-6">
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {entitled
                ? "Review today’s unlocked selections or audit the settled track record."
                : "Activate VIP with Mobile Money or card — access opens automatically."}
            </p>
            <div className="mt-auto pt-5">
              {entitled ? (
                <Link href="/results" className="btn btn-ghost">
                  View results ledger
                </Link>
              ) : (
                <Link href="/vip" className="btn btn-primary">
                  Join VIP
                </Link>
              )}
            </div>
          </div>
        </div>

        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="mt-2 font-display text-3xl text-text">
                {entitled ? "VIP + public picks" : "Public picks & VIP preview"}
              </h2>
            </div>
            <Link href="/predictions" className="text-sm text-accent hover:underline">
              Browse full predictions →
            </Link>
          </div>
          <div className="mt-5">
            <PicksTable
              picks={picks}
              emptyMessage="No predictions scheduled for today yet."
            />
          </div>
        </section>

        <section className="mt-14">
          <h2 className="mt-2 font-display text-3xl text-text">
            Subscription history
          </h2>
          {subscriptions.length === 0 ? (
            <div className="surface-card mt-5 px-6 py-10 text-center text-sm text-muted">
              No purchases yet. <Link href="/vip" className="text-accent underline">View VIP packages</Link>.
            </div>
          ) : (
            <div className="surface-card mt-5 overflow-x-auto">
              <table className="ledger-table min-w-[720px]">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Status</th>
                    <th>Payment ref</th>
                    <th>Starts</th>
                    <th>Ends</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map((sub) => {
                    const plan = plans.find((p) => p.id === sub.planId);
                    return (
                      <tr key={sub.id}>
                        <td className="font-medium">{plan?.name ?? sub.planId}</td>
                        <td><StatusPillForSubscription status={sub.status} /></td>
                        <td className="font-mono text-xs text-muted">{sub.paymentRef}</td>
                        <td className="text-muted tabular">{formatDate(sub.startsAt)}</td>
                        <td className="text-muted tabular">{formatDate(sub.endsAt)}</td>
                        <td className="tabular">
                          {plan ? formatMoney(plan.price, plan.currency) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatusPillForSubscription({ status }: { status: string }) {
  const tone =
    status === "active"
      ? "text-accent bg-accent-dim"
      : status === "pending"
        ? "text-[var(--pending)] bg-[color-mix(in_srgb,var(--pending)_12%,transparent)]"
        : "text-muted bg-elevated";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.08em] ${tone}`}>
      {status === "pending" && <Clock size={11} aria-hidden />}
      {status}
    </span>
  );
}
