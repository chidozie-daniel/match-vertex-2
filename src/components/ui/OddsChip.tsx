import { formatOdds } from "@/lib/utils";

export function OddsChip({ odds }: { odds: number }) {
  return (
    <span className="tabular inline-flex min-w-[3.25rem] items-center justify-center rounded-md border border-rule bg-elevated px-2 py-1 font-mono text-sm text-text">
      {formatOdds(odds)}
    </span>
  );
}
