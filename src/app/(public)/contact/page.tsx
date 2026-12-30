import type { Metadata } from "next";
import { MessageCircle, Mail, Phone, Send } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Match Vertex via WhatsApp, Telegram, email or phone.",
};

export default function ContactPage() {
  const channels = [
    {
      title: "WhatsApp Channel",
      href: brand.contact.whatsappChannel,
      icon: MessageCircle,
      detail: "Announcements and community updates",
    },
    {
      title: "Telegram Channel",
      href: brand.contact.telegramChannel,
      icon: Send,
      detail: "Fast updates and VIP notices",
    },
    {
      title: "Direct WhatsApp",
      href: brand.contact.whatsappDirect,
      icon: MessageCircle,
      detail: "Talk to support",
    },
    {
      title: "Email",
      href: `mailto:${brand.contact.email}`,
      icon: Mail,
      detail: brand.contact.email,
    },
    {
      title: "Phone",
      href: `tel:${brand.contact.phone.replace(/\s/g, "")}`,
      icon: Phone,
      detail: brand.contact.phone,
    },
  ];

  return (
    <div className="section-pad">
      <div className="container-mv">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">We’re here</h1>
          <p className="mt-3 max-w-xl text-muted">
            Reach Match Vertex through the official channels below. For VIP
            activation issues after payment, include your payment reference.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {channels.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.04}>
              <a
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="surface-card flex gap-4 p-6 transition-colors hover:border-accent/40"
              >
                <c.icon className="mt-0.5 text-accent" size={20} aria-hidden />
                <span>
                  <span className="block font-medium text-text">{c.title}</span>
                  <span className="mt-1 block text-sm text-muted">{c.detail}</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
