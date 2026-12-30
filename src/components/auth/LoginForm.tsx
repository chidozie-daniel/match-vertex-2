"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";

export function LoginForm({
  next,
  demoEnabled,
  emailOnly = false,
}: {
  next: string;
  demoEnabled: boolean;
  emailOnly?: boolean;
}) {
  const router = useRouter();
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [magicLink, setMagicLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function requestLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setMagicLink(null);
    try {
      const res = await fetch("/api/auth/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create sign-in link");
      setMagicLink(data.magicLink ?? null);
      setMessage(
        data.message || "One-time sign-in link created (valid for 15 minutes).",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  async function demoLogin(role: "member" | "admin") {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign-in failed");
      router.push(role === "admin" ? "/admin" : next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={requestLink} className="space-y-4">
        <label className="block">
          <input
            type="text"
            required
            autoComplete="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={emailOnly ? "you@example.com" : "you@example.com or +256 7…"}
            className="mt-2 w-full rounded-lg border border-rule bg-surface px-4 py-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Creating link…" : "Send one-time sign-in link"}
          <ArrowRight size={16} aria-hidden />
        </button>
        <p className="text-xs leading-relaxed text-muted">
          {emailOnly
            ? "Passwordless sign-in: we email you a single-use link to access your account."
            : "Passwordless sign-in: we create a single-use link for this device. In local demo mode the link is displayed on screen instead of emailed."}
        </p>
      </form>

      {message && (
        <div className="surface-card space-y-3 p-4 text-sm text-text">
          <p className="text-accent">{message}</p>
          {magicLink && (
            <a
              href={magicLink}
              className="inline-flex items-center gap-2 font-medium text-accent underline underline-offset-2"
            >
              <KeyRound size={15} aria-hidden />
              Open sign-in link
            </a>
          )}
        </div>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}

      {demoEnabled && (
        <div className="border-t border-rule pt-6">
          <p className="mt-2 text-sm text-muted">
            Explore the member area and admin console with seeded demo accounts.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={loading}
              onClick={() => demoLogin("member")}
            >
              Continue as demo member
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={loading}
              onClick={() => demoLogin("admin")}
            >
              <ShieldCheck size={16} aria-hidden />
              Continue as demo admin
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
