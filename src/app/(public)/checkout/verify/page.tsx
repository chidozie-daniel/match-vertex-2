import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getSubscriptionByPaymentRef } from "@/lib/data/store";

export const instant = false;
export const metadata: Metadata = { title: "Payment verification" };

export default async function CheckoutVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const sub = ref ? await getSubscriptionByPaymentRef(ref) : null;
  const user = await getCurrentUser();
  const belongsToUser = !!sub && !!user && sub.userId === user.id;

  return (
    <div className="section-pad">
      <div className="container-mv max-w-xl">
        <h1 className="display mt-3 text-4xl text-text">Checking your payment</h1>
        <p className="mt-4 text-muted">
          VIP access is activated by our signed payment webhook — usually within
          seconds. Refresh in a moment if the webhook is still arriving.
        </p>
        <div className="surface-card mt-8 p-6 text-sm">
          <p className="text-muted">Reference</p>
          <p className="mt-1 font-mono text-text">{ref || "—"}</p>
          <p className="mt-4 text-muted">Current status</p>
          <p className="mt-1 uppercase text-accent">
            {belongsToUser ? sub!.status : "Pending confirmation"}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard" className="btn btn-primary">
              View dashboard
            </Link>
            <Link href="/contact" className="btn btn-ghost">
              Need help?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
