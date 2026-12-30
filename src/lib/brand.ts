export const brand = {
  name: "Match Vertex",
  legalName: "Match Vertex",
  tagline: "Precision. Analysis. Better Football Insights.",
  description:
    "Your destination for carefully researched football predictions, detailed match analysis and daily football insights.",
  year: 2026,
  accent: "#3DFA7A",
  contact: {
    email: "hello@matchvertex.com",
    phone: "+256 700 000 000",
    whatsappDirect: "https://wa.me/256700000000",
    whatsappChannel: "https://whatsapp.com/channel/PLACEHOLDER",
    telegramChannel: "https://t.me/matchvertex",
    telegramAdmin: "https://t.me/matchvertex_admin",
  },
  payments: {
    provider: "flutterwave" as const,
    currencies: ["UGX", "USD"] as const,
    methods: ["Mobile Money (MTN / Airtel)", "Card"] as const,
  },
  disclaimer:
    "Match Vertex provides sports analysis and information for entertainment. Outcomes are never guaranteed. Please gamble responsibly. 18+ only.",
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/predictions", label: "Today’s Predictions" },
  { href: "/vip", label: "VIP Packages" },
  { href: "/results", label: "Results" },
  { href: "/contact", label: "Contact Us" },
] as const;
