import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Match Vertex home"
    >
      <span
        aria-hidden
        className="grid h-9 w-9 place-items-center rounded-full border border-rule bg-elevated"
      >
        <span className="relative h-4 w-4">
          <span className="absolute inset-0 rounded-full border border-accent/70" />
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-accent/70" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-accent/70" />
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </span>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[1.05rem] tracking-tight text-text">
            Match Vertex
          </span>
          <span className="mt-0.5 block text-[0.65rem] uppercase tracking-[0.16em] text-muted">
            Football insights
          </span>
        </span>
      )}
    </Link>
  );
}
