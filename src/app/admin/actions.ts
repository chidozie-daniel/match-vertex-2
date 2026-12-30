"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { updateCatalogData } from "@/lib/cache-tags";
import {
  getPickById,
  setAnnouncement,
  setPlanActive,
  setSubscriptionStatus,
  settlePick,
  upsertPick,
} from "@/lib/data/store";
import type { PickStatus, SubscriptionStatus } from "@/lib/types";

const pickSchema = z.object({
  id: z.string().optional(),
  league: z.string().trim().min(2).max(80),
  homeTeam: z.string().trim().min(1).max(80),
  awayTeam: z.string().trim().min(1).max(80),
  kickoffIso: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid kickoff"),
  market: z.string().trim().min(2).max(100),
  tip: z.string().trim().min(1).max(140),
  odds: z.coerce.number().min(1.01).max(100),
  confidence: z.coerce.number().int().min(1).max(99),
  isVIP: z.boolean(),
  published: z.boolean(),
});

export async function savePickAction(input: z.input<typeof pickSchema>) {
  const admin = await requireAdmin();
  const parsed = pickSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid pick" };
  }
  const data = parsed.data;
  const existing = data.id ? await getPickById(data.id) : null;
  if (data.id && !existing) return { error: "Pick not found" };

  await upsertPick({
    ...(data.id ? { id: data.id } : {}),
    sport: "football",
    league: data.league,
    homeTeam: data.homeTeam,
    awayTeam: data.awayTeam,
    kickoffAt: new Date(data.kickoffIso).toISOString(),
    market: data.market,
    tip: data.tip,
    odds: data.odds,
    confidence: data.confidence,
    isVIP: data.isVIP,
    publishedAt: data.published
      ? (existing?.publishedAt || new Date().toISOString())
      : "",
  });
  updateCatalogData();
  revalidatePath("/admin/picks");
  return { ok: true, adminId: admin.id };
}

export async function settlePickAction(formData: FormData) {
  const admin = await requireAdmin();
  const schema = z.object({
    pickId: z.string().min(1),
    status: z.enum(["won", "lost", "void"]),
    resultNote: z.string().max(240).optional(),
  });
  const parsed = schema.safeParse({
    pickId: formData.get("pickId"),
    status: formData.get("status"),
    resultNote: formData.get("resultNote") || undefined,
  });
  if (!parsed.success) return;
  await settlePick(
    parsed.data.pickId,
    parsed.data.status as Exclude<PickStatus, "pending">,
    admin.id,
    parsed.data.resultNote,
  );
  updateCatalogData();
  revalidatePath("/admin/picks");
}

export async function togglePlanAction(formData: FormData) {
  await requireAdmin();
  const planId = String(formData.get("planId") ?? "");
  const active = formData.get("active") === "true";
  if (!planId) return;
  await setPlanActive(planId, active);
  updateCatalogData();
  revalidatePath("/admin/plans");
}

export async function setSubscriptionStatusAction(formData: FormData) {
  await requireAdmin();
  const schema = z.object({
    subscriptionId: z.string().min(1),
    status: z.enum(["pending", "active", "expired", "failed", "refunded"]),
  });
  const parsed = schema.safeParse({
    subscriptionId: formData.get("subscriptionId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;
  await setSubscriptionStatus(
    parsed.data.subscriptionId,
    parsed.data.status as SubscriptionStatus,
  );
  updateCatalogData();
  revalidatePath("/admin/subscriptions");
}

export async function setAnnouncementAction(formData: FormData) {
  await requireAdmin();
  await setAnnouncement(String(formData.get("announcement") ?? ""));
  updateCatalogData();
  revalidatePath("/admin/content");
}
