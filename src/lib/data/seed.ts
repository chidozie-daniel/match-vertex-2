import type { FaqItem, Pick, Plan, Profile, Subscription } from "@/lib/types";

function iso(daysFromNow: number, hour = 15) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

function past(daysAgo: number, hour = 15) {
  return iso(-daysAgo, hour);
}

/** Illustrative sample picks for UI/demo only — not real performance claims. */
export const seedPicks: Pick[] = [
  {
    id: "pk_today_1",
    sport: "football",
    league: "Premier League",
    homeTeam: "Arsenal",
    awayTeam: "Brighton",
    kickoffAt: iso(0, 15),
    market: "Match Result",
    tip: "Arsenal to win",
    odds: 1.72,
    confidence: 72,
    isVIP: false,
    status: "pending",
    publishedAt: past(0, 8),
    settledAt: null,
    resultNote: null,
  },
  {
    id: "pk_today_2",
    sport: "football",
    league: "La Liga",
    homeTeam: "Sevilla",
    awayTeam: "Villarreal",
    kickoffAt: iso(0, 18),
    market: "Both Teams to Score",
    tip: "Yes",
    odds: 1.85,
    confidence: 68,
    isVIP: false,
    status: "pending",
    publishedAt: past(0, 8),
    settledAt: null,
    resultNote: null,
  },
  {
    id: "pk_today_3",
    sport: "football",
    league: "Serie A",
    homeTeam: "Inter",
    awayTeam: "Napoli",
    kickoffAt: iso(0, 19),
    market: "Over/Under 2.5",
    tip: "Over 2.5",
    odds: 1.95,
    confidence: 74,
    isVIP: true,
    status: "pending",
    publishedAt: past(0, 9),
    settledAt: null,
    resultNote: null,
  },
  {
    id: "pk_today_4",
    sport: "football",
    league: "Ligue 1",
    homeTeam: "Lyon",
    awayTeam: "Nice",
    kickoffAt: iso(0, 20),
    market: "Double Chance",
    tip: "Lyon or Draw",
    odds: 1.45,
    confidence: 70,
    isVIP: true,
    status: "pending",
    publishedAt: past(0, 9),
    settledAt: null,
    resultNote: null,
  },
  {
    id: "pk_past_1",
    sport: "football",
    league: "Bundesliga",
    homeTeam: "Dortmund",
    awayTeam: "Frankfurt",
    kickoffAt: past(1, 16),
    market: "Match Result",
    tip: "Dortmund to win",
    odds: 1.9,
    confidence: 71,
    isVIP: false,
    status: "won",
    publishedAt: past(2, 8),
    settledAt: past(1, 18),
    resultNote: "Settled after FT",
  },
  {
    id: "pk_past_2",
    sport: "football",
    league: "Eredivisie",
    homeTeam: "Ajax",
    awayTeam: "PSV",
    kickoffAt: past(2, 14),
    market: "Both Teams to Score",
    tip: "Yes",
    odds: 1.7,
    confidence: 65,
    isVIP: false,
    status: "lost",
    publishedAt: past(3, 8),
    settledAt: past(2, 16),
    resultNote: null,
  },
  {
    id: "pk_past_3",
    sport: "football",
    league: "Championship",
    homeTeam: "Leeds",
    awayTeam: "Norwich",
    kickoffAt: past(3, 15),
    market: "Over/Under 2.5",
    tip: "Over 2.5",
    odds: 1.8,
    confidence: 69,
    isVIP: true,
    status: "void",
    publishedAt: past(4, 8),
    settledAt: past(3, 12),
    resultNote: "Match postponed",
  },
  {
    id: "pk_past_4",
    sport: "football",
    league: "Primeira Liga",
    homeTeam: "Porto",
    awayTeam: "Braga",
    kickoffAt: past(4, 20),
    market: "Match Result",
    tip: "Porto to win",
    odds: 1.65,
    confidence: 73,
    isVIP: false,
    status: "won",
    publishedAt: past(5, 8),
    settledAt: past(4, 22),
    resultNote: null,
  },
];

export const seedPlans: Plan[] = [
  {
    id: "plan_daily",
    name: "Daily VIP",
    price: 15,
    currency: "USD",
    durationDays: 1,
    features: [
      "Today’s exclusive VIP selections",
      "On-site gated access",
      "Kickoff reminders",
      "WhatsApp / Telegram alerts",
    ],
    active: true,
  },
  {
    id: "plan_weekly",
    name: "Weekly VIP",
    price: 49,
    currency: "USD",
    durationDays: 7,
    features: [
      "All VIP selections for 7 days",
      "Priority support",
      "On-site gated access",
      "Community channel access",
    ],
    active: true,
    popular: true,
  },
  {
    id: "plan_monthly",
    name: "Monthly VIP",
    price: 149,
    currency: "USD",
    durationDays: 30,
    features: [
      "Full month of VIP selections",
      "Priority support",
      "Results ledger access depth",
      "Direct admin contact",
    ],
    active: true,
  },
];

export const seedFaqs: FaqItem[] = [
  {
    id: "faq_1",
    question: "What is Match Vertex?",
    answer:
      "Match Vertex is a football analysis and prediction platform. We publish researched selections, match context and a public results ledger. VIP membership unlocks exclusive selections on the site.",
  },
  {
    id: "faq_2",
    question: "How do I access VIP predictions?",
    answer:
      "Choose a VIP package, complete payment via Flutterwave (Mobile Money or card), and access unlocks automatically on your member dashboard once the payment webhook confirms.",
  },
  {
    id: "faq_3",
    question: "What payment methods are accepted?",
    answer:
      "We accept Mobile Money (MTN / Airtel) and cards through Flutterwave. Supported currencies include UGX and USD depending on the checkout configuration.",
  },
  {
    id: "faq_4",
    question: "How do I receive my predictions?",
    answer:
      "Public selections appear on Today’s Predictions. VIP selections unlock on-site after an active subscription. Optional WhatsApp and Telegram channels carry announcements — they are not the activation path.",
  },
  {
    id: "faq_5",
    question: "Are football predictions guaranteed?",
    answer:
      "No. Football outcomes cannot be guaranteed. Match Vertex provides analysis for entertainment and information. Never stake more than you can afford to lose.",
  },
  {
    id: "faq_6",
    question: "How can I contact customer support?",
    answer:
      "Use the Contact page, email hello@matchvertex.com, or message our WhatsApp / Telegram channels listed in Stay Connected.",
  },
];

export const seedAdmin: Profile = {
  id: "user_admin",
  email: "admin@matchvertex.com",
  contact: "+256700000001",
  role: "admin",
  createdAt: past(30, 10),
};

export const seedMember: Profile = {
  id: "user_demo",
  email: "member@matchvertex.com",
  contact: "+256700000002",
  role: "member",
  createdAt: past(10, 10),
};

export const seedSubscriptions: Subscription[] = [];
