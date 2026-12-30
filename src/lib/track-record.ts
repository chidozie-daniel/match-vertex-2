import type { Pick } from "@/lib/types";

/** Flat 1-unit stake yield from settled picks. Voids excluded. */
export function computeTrackRecord(picks: Pick[]) {
  const settled = picks.filter((p) => p.status === "won" || p.status === "lost");
  const voids = picks.filter((p) => p.status === "void").length;
  const wins = settled.filter((p) => p.status === "won").length;
  const losses = settled.filter((p) => p.status === "lost").length;
  const stake = settled.length;
  const profit = settled.reduce((sum, p) => {
    if (p.status === "won") return sum + (p.odds - 1);
    if (p.status === "lost") return sum - 1;
    return sum;
  }, 0);
  const yieldPct = stake === 0 ? 0 : (profit / stake) * 100;
  return {
    wins,
    losses,
    voids,
    settled: stake,
    profit: Number(profit.toFixed(2)),
    yieldPct: Number(yieldPct.toFixed(1)),
    rules:
      "Track record assumes a flat 1-unit stake on every settled pick. Void picks are excluded from win/loss counts and from the yield denominator. Figures are computed from settled records — never hand-typed.",
  };
}
