import type { Metadata } from "next";
import { Reveal } from "@/components/ui/Reveal";
import { PricingCard } from "@/components/vip/PricingCard";
import { brand } from "@/lib/brand";
import { cachedPlans } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "VIP Packages",
  description:
    "Subscribe to Match Vertex VIP for exclusive football selections. Mobile Money and card via Flutterwave.",
};

export default async function VipPage() {
  const plans = await cachedPlans();

  return (
    <div className="section-pad">
      <div className="container-mv">
        <Reveal>
          <h1 className="display mt-3 max-w-2xl text-5xl text-text">
            Exclusive selections. Instant on-site access.
          </h1>
          <p className="mt-4 max-w-2xl text-muted">
            Choose a plan, pay with {brand.payments.methods.join(" or ")}, and
            unlock VIP picks on Match Vertex automatically after confirmation.
            Chat channels notify — they do not activate membership.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {plans.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.06}>
              <PricingCard plan={plan} />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="mt-10 text-sm text-muted">{brand.disclaimer}</p>
        </Reveal>
      </div>
    </div>
  );
}
