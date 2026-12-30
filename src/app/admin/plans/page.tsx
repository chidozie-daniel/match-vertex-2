import type { Metadata } from "next";
import { togglePlanAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { getAllPlans } from "@/lib/data/store";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Plans" };

export default async function AdminPlansPage() {
  await requireAdmin();
  const plans = await getAllPlans();

  return (
    <div>
      <h1 className="display mt-3 text-5xl text-text">Manage plans</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Enable or disable VIP packages. Disabled plans disappear from the public
        pricing page immediately, while existing members keep their entitlement.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className="surface-card flex flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl text-text">{plan.name}</p>
                <p className="mt-1 font-mono text-xs text-muted">{plan.id}</p>
              </div>
              <span
                className={
                  plan.active
                    ? "rounded-full bg-accent-dim px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-accent"
                    : "rounded-full bg-elevated px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.1em] text-muted"
                }
              >
                {plan.active ? "Active" : "Disabled"}
              </span>
            </div>
            <p className="mt-5 font-mono text-3xl tabular text-accent">
              {formatMoney(plan.price, plan.currency)}
            </p>
            <p className="mt-1 text-sm text-muted">
              {plan.durationDays} days of VIP access
            </p>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              {plan.features.map((f) => (
                <li key={f}>· {f}</li>
              ))}
            </ul>
            <form action={togglePlanAction} className="mt-auto pt-6">
              <input type="hidden" name="planId" value={plan.id} />
              <input
                type="hidden"
                name="active"
                value={plan.active ? "false" : "true"}
              />
              <button type="submit" className="btn btn-ghost w-full">
                {plan.active ? "Disable plan" : "Enable plan"}
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
