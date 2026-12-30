"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import type { Plan } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";

export function PricingCard({ plan }: { plan: Plan }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/login?next=/vip");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.redirectUrl) {
        if (data.redirectUrl.startsWith("http")) {
          window.location.assign(data.redirectUrl);
        } else {
          router.push(data.redirectUrl);
        }
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article
      className={cn(
        "surface-card relative flex h-full flex-col p-6 transition-transform duration-200 hover:-translate-y-0.5",
        plan.popular && "border-accent/50 ring-1 ring-accent/30",
      )}
    >
      {plan.popular && (
        <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink">
          Most chosen
        </span>
      )}
      <h3 className="mt-3 font-display text-2xl text-text">{plan.name}</h3>
      <p className="mt-4 font-mono text-3xl tabular text-accent">
        {formatMoney(plan.price, plan.currency)}
      </p>
      <ul className="mt-6 flex-1 space-y-3 text-sm text-muted">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn btn-primary mt-8 w-full"
        onClick={checkout}
        disabled={loading}
      >
        {loading ? "Starting checkout…" : "Join VIP"}
      </button>
      {error && <p className="mt-3 text-xs text-danger">{error}</p>}
    </article>
  );
}
