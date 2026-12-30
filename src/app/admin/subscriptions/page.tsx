import type { Metadata } from "next";
import { setSubscriptionStatusAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import {
  getAllPlans,
  getAllProfiles,
  getAllSubscriptions,
} from "@/lib/data/store";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Subscriptions" };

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

export default async function AdminSubscriptionsPage() {
  await requireAdmin();
  const [subs, plans, profiles] = await Promise.all([
    getAllSubscriptions(),
    getAllPlans(),
    getAllProfiles(),
  ]);

  return (
    <div>
      <h1 className="display mt-3 text-5xl text-text">Subscriptions</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Subscriptions activate from signed payment webhooks. Manual status
        changes are reserved for verified payment disputes and are logged in the
        audit trail.
      </p>

      <div className="surface-card mt-10 overflow-x-auto">
        <table className="ledger-table min-w-[920px]">
          <thead>
            <tr>
              <th>Member</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Payment ref</th>
              <th>Starts</th>
              <th>Ends</th>
              <th>Amount</th>
              <th>Manual override</th>
            </tr>
          </thead>
          <tbody>
            {subs.map((sub) => {
              const user = profiles.find((p) => p.id === sub.userId);
              const plan = plans.find((p) => p.id === sub.planId);
              return (
                <tr key={sub.id}>
                  <td>
                    <p className="text-text">
                      {user?.email || user?.contact || sub.userId}
                    </p>
                    <p className="font-mono text-[0.65rem] text-muted">
                      {sub.userId}
                    </p>
                  </td>
                  <td>{plan?.name ?? sub.planId}</td>
                  <td className="uppercase text-xs text-accent">{sub.status}</td>
                  <td className="font-mono text-xs text-muted">
                    {sub.paymentRef}
                  </td>
                  <td className="text-muted tabular">{formatDate(sub.startsAt)}</td>
                  <td className="text-muted tabular">{formatDate(sub.endsAt)}</td>
                  <td className="tabular">
                    {plan ? formatMoney(plan.price, plan.currency) : "—"}
                  </td>
                  <td>
                    <form
                      action={setSubscriptionStatusAction}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="hidden"
                        name="subscriptionId"
                        value={sub.id}
                      />
                      <select
                        name="status"
                        defaultValue={sub.status}
                        aria-label={`Status for ${sub.paymentRef}`}
                        className="rounded-full border border-rule bg-ink px-2.5 py-1 text-xs text-text focus:border-accent focus:outline-none"
                      >
                        <option value="pending">pending</option>
                        <option value="active">active</option>
                        <option value="expired">expired</option>
                        <option value="failed">failed</option>
                        <option value="refunded">refunded</option>
                      </select>
                      <button
                        type="submit"
                        className="btn btn-ghost !px-3 !py-1 text-xs"
                      >
                        Apply
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
