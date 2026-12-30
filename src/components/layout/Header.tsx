"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { navLinks } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function Header({ action }: { action?: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-rule/80 bg-ink/85 backdrop-blur-md">
      <div className="container-mv flex h-16 items-center justify-between gap-4 px-[clamp(1.25rem,4vw,3.5rem)]">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm text-muted transition-colors hover:text-text",
                  active && "bg-elevated text-text",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">{action}</div>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-rule text-text lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-rule bg-ink lg:hidden"
      >
        <nav
          className="container-mv flex flex-col gap-1 px-[clamp(1.25rem,4vw,3.5rem)] py-4"
          aria-label="Mobile"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-base text-text hover:bg-elevated"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2" onClick={() => setOpen(false)}>
            {action}
          </div>
        </nav>
      </div>
    </header>
  );
}
