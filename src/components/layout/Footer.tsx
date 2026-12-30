import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { brand, navLinks } from "@/lib/brand";

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms and Conditions" },
  { href: "/refund", label: "Refund Policy" },
  { href: "/responsible-gambling", label: "Responsible Gambling" },
];

export function Footer() {
  return (
    <footer className="border-t border-rule bg-surface">
      <div className="container-mv section-pad !py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {brand.description} We combine football knowledge, statistical
              analysis and match research for our community.
            </p>
            <p className="mt-4 text-xs text-muted">{brand.disclaimer}</p>
          </div>

          <div>
            <ul className="mt-4 space-y-2 text-sm">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-text/90 hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" className="text-text/90 hover:text-accent">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href={brand.contact.whatsappChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  WhatsApp Channel
                </a>
              </li>
              <li>
                <a
                  href={brand.contact.telegramChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  Telegram Channel
                </a>
              </li>
              <li>
                <a
                  href={brand.contact.whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  Direct WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${brand.contact.email}`} className="hover:text-accent">
                  {brand.contact.email}
                </a>
              </li>
              <li className="text-muted">{brand.contact.phone}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-rule pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {brand.year} Match Vertex. All Rights Reserved. 18+</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
