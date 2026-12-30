import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DemoCheckout } from "@/components/checkout/DemoCheckout";
import { getCurrentUser } from "@/lib/auth";
import { getAllPlans, getSubscriptionByPaymentRef } from "@/lib/data/store";
import { isFlutterwaveConfigured } from "@/lib/payments";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatMoney } from "@/lib/utils";

export const instant = false;
export const metadata: Metadata = { title: "Checkout" };

export default async function LocalCheckoutPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/checkout/${ref}`)}`);

  const sub = await getSubscriptionByPaymentRef(ref);
  if (!sub || (sub.userId !== user.id && user.role !== "admin")) {
    redirect("/vip?error=checkout_not_found");
  }
  if (isFlutterwaveConfigured() || isSupabaseConfigured()) redirect("/dashboard");

  const plans = await getAllPlans();
  const plan = plans.find((p) => p.id === sub.planId);

  return (
    <div className="section-pad">
      <div className="container-mv max-w-xl">
        <h1 className="display mt-3 text-4xl text-text">Confirm your VIP access</h1>
        <p className="mt-3 text-muted">
          Verify the plan and payment reference below. Activation is idempotent.
        </p>

        <div className="surface-card mt-8 p-6">
          <dl className="divide-y divide-rule text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Plan</dt>
              <dd className="font-medium text-text">
                {plan?.name ?? sub.planId} ({plan?.durationDays ?? 0} days)
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Amount</dt>
              <dd className="font-mono tabular text-accent">
                {plan ? formatMoney(plan.price, plan.currency) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Payment reference</dt>
              <dd className="font-mono text-xs text-text">{sub.paymentRef}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Status</dt>
              <dd className="uppercase text-muted">{sub.status}</dd>
            </div>
          </dl>
          {sub.status === "pending" ? (
            <DemoCheckout paymentRef={sub.paymentRef} />
          ) : (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-text">
                This checkout is already <strong>{sub.status}</strong>.
              </p>
              <Link href="/dashboard" className="btn btn-primary">
                Go to dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
