"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

export function DemoCheckout({ paymentRef }: { paymentRef: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"successful" | "failed" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(outcome: "successful" | "failed") {
    setLoading(outcome);
    setError(null);
    try {
      const res = await fetch("/api/checkout/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentRef, outcome }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (outcome === "successful") {
        router.push("/dashboard?activated=1");
        router.refresh();
      } else {
        router.push("/dashboard?payment=failed");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setLoading(null);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading !== null}
          onClick={() => submit("successful")}
        >
          <CheckCircle2 size={16} aria-hidden />
          {loading === "successful" ? "Confirming…" : "Simulate successful payment"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={loading !== null}
          onClick={() => submit("failed")}
        >
          <XCircle size={16} aria-hidden />
          {loading === "failed" ? "Updating…" : "Simulate failed payment"}
        </button>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <p className="text-xs leading-relaxed text-muted">
        This local gateway stands in for Flutterwave until
        <code className="mx-1 text-text">FLUTTERWAVE_SECRET_KEY</code> and
        <code className="mx-1 text-text">FLUTTERWAVE_PUBLIC_KEY</code> are set.
        With live keys configured, checkout redirects to Flutterwave and only a
        signed webhook activates VIP access.
      </p>
    </div>
  );
}
