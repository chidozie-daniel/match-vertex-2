import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  ClipboardList,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { PicksTable } from "@/components/picks/PicksTable";
import { Countdown } from "@/components/ui/Countdown";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { getEntitlement } from "@/lib/auth";
import { brand } from "@/lib/brand";
import {
  cachedAnnouncement,
  cachedFaqs,
  cachedTodayPicks,
} from "@/lib/data/queries";

const services = [
  {
    title: "Football Predictions",
    body: "Daily researched selections covering different leagues and competitions.",
    href: "/predictions",
    icon: Target,
  },
  {
    title: "VIP Predictions",
    body: "Exclusive paid packages for members who subscribe to VIP access.",
    href: "/vip",
    icon: Lock,
  },
  {
    title: "Match Analysis",
    body: "Statistics, team form and context that shape each selection.",
    href: "/predictions",
    icon: BarChart3,
  },
  {
    title: "Results & Performance",
    body: "Previously published predictions with actual outcomes — computed, not claimed.",
    href: "/results",
    icon: ClipboardList,
  },
];

const why = [
  {
    title: "Carefully researched",
    body: "Selections built from match context, not noise.",
    icon: Sparkles,
  },
  {
    title: "Statistical analysis",
    body: "Form, performance and relevant football factors.",
    icon: BarChart3,
  },
  {
    title: "Daily updates",
    body: "Fresh information for the matches that matter today.",
    icon: ClipboardList,
  },
  {
    title: "Transparent results",
    body: "A public ledger derived from settled picks only.",
    icon: ShieldCheck,
  },
  {
    title: "Accessible support",
    body: "Human help via WhatsApp, Telegram and email.",
    icon: MessageCircle,
  },
  {
    title: "Dedicated VIP",
    body: "Membership that unlocks exclusive selections on-site.",
    icon: Lock,
  },
];

export default async function HomePage() {
  const announcement = await cachedAnnouncement();
  const faqs = (await cachedFaqs()).slice(0, 6);

  return (
    <>
      {announcement && (
        <div className="border-b border-accent/30 bg-accent-dim/40 px-4 py-2.5 text-center text-sm text-text">
          {announcement}
        </div>
      )}
      {/* Hero */}
      <section className="relative min-h-[88vh] overflow-hidden border-b border-rule">
        <Image
          src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1800&q=80"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_35%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,15,12,0.42)_0%,rgba(11,15,12,0.72)_42%,rgba(11,15,12,0.92)_78%,var(--ink)_100%),radial-gradient(ellipse_at_68%_35%,rgba(61,250,122,0.10),transparent_52%)]"
        />
        <div className="relative container-mv flex min-h-[88vh] flex-col justify-end section-pad !pb-16 !pt-24">
          <Reveal>
            <h1 className="display mt-4 max-w-3xl text-[clamp(3rem,9vw,5.75rem)] text-text">
              {brand.name.toUpperCase()}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-accent/90 md:text-xl">
              {brand.tagline}
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              Welcome to Match Vertex — researched football predictions, detailed
              match analysis and daily insights. We combine football knowledge,
              statistical analysis and match research to deliver informative
              selections to our community.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/predictions" className="btn btn-primary">
                Explore Today’s Predictions
              </Link>
              <Link href="/vip" className="btn btn-ghost">
                Join Our VIP Community
              </Link>
            </div>
            <Suspense fallback={null}>
              <NextKickoff />
            </Suspense>
          </Reveal>
        </div>
      </section>

      {/* About */}
      <section className="section-pad border-b border-rule">
        <div className="container-mv grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-end">
          <Reveal>
            <h2 className="display mt-3 text-4xl text-text md:text-5xl">
              Analysis first. Hype nowhere.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="space-y-4 text-base leading-relaxed text-muted">
              <p>
                Match Vertex is a football analysis and prediction platform
                dedicated to researched match selections, statistical insights
                and daily football information.
              </p>
              <p>
                Our approach focuses on match statistics, team performance,
                recent form and other relevant factors so our audience can make
                more informed decisions.
              </p>
              <p>
                We aim to build a reliable football community through
                transparency, consistency and quality information.
              </p>
              <Link href="/about" className="inline-flex text-sm font-medium text-accent hover:underline">
                Read more about us →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="section-pad border-b border-rule">
        <div className="container-mv">
          <Reveal>
            <h2 className="display mt-3 text-4xl text-text">What we offer</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.05}>
                <Link
                  href={s.href}
                  className="surface-card group block h-full p-6 transition-colors hover:border-accent/40"
                >
                  <s.icon className="text-accent" size={22} aria-hidden />
                  <h3 className="mt-4 font-display text-2xl text-text">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {s.body}
                  </p>
                  <span className="mt-5 inline-block text-sm text-accent opacity-0 transition-opacity group-hover:opacity-100">
                    Open →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="section-pad border-b border-rule bg-surface/50">
        <div className="container-mv">
          <Reveal>
            <h2 className="display mt-3 max-w-xl text-4xl text-text">
              Stay connected with Match Vertex
            </h2>
            <p className="mt-3 max-w-xl text-muted">
              Follow announcements, receive updates and become part of our
              community.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "WhatsApp Channel",
                href: brand.contact.whatsappChannel,
                icon: MessageCircle,
                label: "Join channel",
              },
              {
                title: "Telegram Channel",
                href: brand.contact.telegramChannel,
                icon: Send,
                label: "Join channel",
              },
              {
                title: "Direct WhatsApp",
                href: brand.contact.whatsappDirect,
                icon: MessageCircle,
                label: "Message us",
              },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 0.05}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-card flex h-full flex-col p-6 transition-colors hover:border-accent/40"
                >
                  <c.icon className="text-accent" size={22} aria-hidden />
                  <h3 className="mt-4 text-lg font-medium text-text">
                    {c.title}
                  </h3>
                  <span className="mt-auto pt-6 text-sm text-accent">
                    {c.label} →
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Today's predictions */}
      <section className="section-pad border-b border-rule">
        <div className="container-mv">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="display mt-3 text-4xl text-text">
                Today’s predictions
              </h2>
              <p className="mt-2 text-sm text-muted">
                Public selections are open. VIP rows show a locked preview.
              </p>
            </Reveal>
            <Reveal>
              <Link href="/predictions" className="btn btn-ghost">
                View all predictions
              </Link>
            </Reveal>
          </div>
          <div className="mt-8">
            <Suspense fallback={<TableSkeleton />}>
              <TodayPicks />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="section-pad border-b border-rule">
        <div className="container-mv">
          <Reveal>
            <h2 className="display mt-3 text-4xl text-text">
              Why choose Match Vertex?
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {why.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.04}>
                <div className="border-t border-rule pt-5">
                  <w.icon size={18} className="text-accent" aria-hidden />
                  <h3 className="mt-3 text-lg font-medium text-text">
                    {w.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{w.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-pad border-b border-rule bg-surface/40">
        <div className="container-mv">
          <Reveal>
            <h2 className="display mt-3 text-4xl text-text">Three clear steps</h2>
          </Reveal>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              "Explore Match Vertex and view available football information.",
              "Choose a suitable VIP subscription if you want exclusive selections.",
              "Complete payment — access unlocks automatically after confirmation.",
            ].map((step, i) => (
              <Reveal key={step} delay={i * 0.06}>
                <li className="surface-card p-6">
                  <span className="font-mono text-sm text-accent">
                    0{i + 1}
                  </span>
                  <p className="mt-4 text-base leading-relaxed text-text">
                    {step}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="container-mv grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <h2 className="display mt-3 text-4xl text-text">
              Questions, answered
            </h2>
            <Link
              href="/faq"
              className="mt-6 inline-flex text-sm font-medium text-accent hover:underline"
            >
              View all FAQs →
            </Link>
          </Reveal>
          <Reveal delay={0.06}>
            <FaqAccordion items={faqs} />
          </Reveal>
        </div>
      </section>
    </>
  );
}

async function NextKickoff() {
  const today = await cachedTodayPicks(false);
  const nextKick = today[0]?.kickoffAt;
  if (!nextKick) return null;
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3 text-sm text-muted">
      <span>Next featured kickoff</span>
      <Countdown targetIso={nextKick} />
    </div>
  );
}

async function TodayPicks() {
  const { entitled } = await getEntitlement();
  const today = await cachedTodayPicks(entitled);
  return (
    <PicksTable
      picks={today}
      emptyMessage="No predictions scheduled for today yet. Check back soon or browse the archive."
    />
  );
}
