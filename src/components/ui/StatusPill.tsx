import type { PickStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const map: Record<PickStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "text-[var(--pending)] bg-[color-mix(in_srgb,var(--pending)_12%,transparent)]",
  },
  won: {
    label: "Won",
    className: "text-accent bg-accent-dim",
  },
  lost: {
    label: "Lost",
    className: "text-danger bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]",
  },
  void: {
    label: "Void",
    className: "text-muted bg-elevated",
  },
};

export function StatusPill({ status }: { status: PickStatus }) {
  const item = map[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.08em]",
        item.className,
      )}
    >
      {item.label}
    </span>
  );
}
