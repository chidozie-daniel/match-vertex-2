"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { savePickAction } from "@/app/admin/actions";
import type { Pick } from "@/lib/types";

function toLocalInputValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PickForm({ pick }: { pick?: Pick }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const kickoffLocal = String(form.get("kickoffLocal") ?? "");
    if (!kickoffLocal) {
      setError("Choose a kickoff date and time");
      setSaving(false);
      return;
    }
    const result = await savePickAction({
      id: pick?.id,
      league: String(form.get("league") ?? ""),
      homeTeam: String(form.get("homeTeam") ?? ""),
      awayTeam: String(form.get("awayTeam") ?? ""),
      kickoffIso: new Date(kickoffLocal).toISOString(),
      market: String(form.get("market") ?? ""),
      tip: String(form.get("tip") ?? ""),
      odds: Number(form.get("odds") ?? 0),
      confidence: Number(form.get("confidence") ?? 0),
      isVIP: form.get("isVIP") === "on",
      published: form.get("published") === "on",
    });
    setSaving(false);
    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }
    if (!pick) {
      e.currentTarget.reset();
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="League" name="league" defaultValue={pick?.league} placeholder="Premier League" required />
        <Field
          label="Kickoff (your local time)"
          name="kickoffLocal"
          type="datetime-local"
          defaultValue={pick ? toLocalInputValue(pick.kickoffAt) : ""}
          suppressHydrationWarning
          required
        />
        <Field label="Home team" name="homeTeam" defaultValue={pick?.homeTeam} required />
        <Field label="Away team" name="awayTeam" defaultValue={pick?.awayTeam} required />
        <Field label="Market" name="market" defaultValue={pick?.market} placeholder="Match Result" required />
        <Field label="Tip" name="tip" defaultValue={pick?.tip} placeholder="Arsenal to win" required />
        <Field label="Odds" name="odds" type="number" step="0.01" min="1.01" defaultValue={pick?.odds ?? 1.8} required />
        <Field label="Confidence (%)" name="confidence" type="number" min="1" max="99" defaultValue={pick?.confidence ?? 65} required />
      </div>
      <div className="flex flex-wrap gap-6 text-sm text-text">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isVIP" defaultChecked={pick?.isVIP ?? false} className="accent-[var(--accent)]" />
          VIP exclusive
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" defaultChecked={pick ? !!pick.publishedAt : true} className="accent-[var(--accent)]" />
          Published on public site
        </label>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? "Saving…" : pick ? "Save changes" : "Create pick"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  ...props
}: {
  label: string;
  name: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      <input
        name={name}
        className="mt-1.5 w-full rounded-lg border border-rule bg-ink px-3 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
        {...props}
      />
    </label>
  );
}
