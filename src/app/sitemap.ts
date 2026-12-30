import type { MetadataRoute } from "next";

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://matchvertex.com").replace(/\/$/, "");

const routes = [
  { path: "/", priority: 1, changeFrequency: "daily" as const },
  { path: "/predictions", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/results", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/vip", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/privacy", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/refund", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/responsible-gambling", priority: 0.5, changeFrequency: "yearly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-12-30"),
    changeFrequency,
    priority,
  }));
}
