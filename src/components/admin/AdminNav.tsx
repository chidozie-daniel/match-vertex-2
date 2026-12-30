"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/picks", label: "Picks" },
  { href: "/admin/plans", label: "Plans" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/content", label: "Content" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-ink/90 backdrop-blur-md">
      <div className="container-mv flex h-16 flex-wrap items-center justify-between gap-4 px-[clamp(1.25rem,4vw,3.5rem)]">
        <div className="flex items-center gap-6">
          <Logo />
          <span className="rounded-full bg-accent-dim px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-accent">
            Admin
          </span>
        </div>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Admin">
          {links.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-text",
                  active && "bg-elevated text-text",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted hover:text-accent"
          >
            View site <ArrowUpRight size={14} aria-hidden />
          </Link>
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
