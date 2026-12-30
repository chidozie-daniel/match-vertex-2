import { createServiceClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type {
  Pick,
  PickStatus,
  Plan,
  Profile,
  PublicPickView,
  SettlementAudit,
  Subscription,
  SubscriptionStatus,
  UserRole,
} from "@/lib/types";
import { redactPick } from "@/lib/data/demo-store";
import { seedFaqs } from "@/lib/data/seed";

type PickRow = Database["public"]["Tables"]["picks"]["Row"];
type PlanRow = Database["public"]["Tables"]["plans"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type SubscriptionRow = Database["public"]["Tables"]["subscriptions"]["Row"];
type AuditRow = Database["public"]["Tables"]["settlement_audit"]["Row"];

function mapPick(row: PickRow): Pick {
  return {
    id: row.id,
    sport: row.sport,
    league: row.league,
    homeTeam: row.home_team,
    awayTeam: row.away_team,
    kickoffAt: row.kickoff_at,
    market: row.market,
    tip: row.tip,
    odds: Number(row.odds),
    confidence: row.confidence,
    isVIP: row.is_vip,
    status: row.status,
    publishedAt: row.published_at,
    settledAt: row.settled_at,
    resultNote: row.result_note,
  };
}

function mapPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    currency: row.currency,
    durationDays: row.duration_days,
    features: row.features ?? [],
    active: row.active,
    popular: row.popular,
  };
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    contact: row.contact,
    role: row.role as UserRole,
    createdAt: row.created_at,
  };
}

function mapSubscription(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    userId: row.user_id,
    planId: row.plan_id,
    status: row.status,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    paymentRef: row.payment_ref,
    provider: row.provider,
    createdAt: row.created_at,
  };
}

function mapAudit(row: AuditRow): SettlementAudit {
  return {
    id: row.id,
    pickId: row.pick_id,
    previousStatus: row.previous_status,
    newStatus: row.new_status,
    adminId: row.admin_id,
    settledAt: row.settled_at,
  };
}

export async function hasActiveSubscription(
  userId: string | null | undefined,
): Promise<boolean> {
  if (!userId) return false;
  return (await getActiveSubscriptionForUser(userId)) !== null;
}

export async function getProfile(
  userId: string | null | undefined,
): Promise<Profile | null> {
  if (!userId) return null;
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`Failed to load profile: ${error.message}`);
  return data ? mapProfile(data) : null;
}

export async function getAllProfiles(): Promise<Profile[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load profiles: ${error.message}`);
  return (data ?? []).map(mapProfile);
}

export async function listPublishedPicks(
  entitled: boolean,
): Promise<PublicPickView[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .not("published_at", "is", null)
    .order("kickoff_at", { ascending: true });
  if (error) throw new Error(`Failed to load picks: ${error.message}`);
  return (data ?? []).map((row) => redactPick(mapPick(row), entitled));
}

export async function listTodayPicks(
  entitled: boolean,
): Promise<PublicPickView[]> {
  const today = new Date().toISOString().slice(0, 10);
  return (await listPublishedPicks(entitled)).filter((p) =>
    p.kickoffAt.startsWith(today),
  );
}

export async function listSettledPicks(): Promise<Pick[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .neq("status", "pending")
    .not("settled_at", "is", null)
    .order("settled_at", { ascending: false });
  if (error) throw new Error(`Failed to load settled picks: ${error.message}`);
  return (data ?? []).map(mapPick);
}

export async function getAllPicks(): Promise<Pick[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .order("kickoff_at", { ascending: false });
  if (error) throw new Error(`Failed to load picks: ${error.message}`);
  return (data ?? []).map(mapPick);
}

export async function getPickById(id: string): Promise<Pick | null> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("picks")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Failed to load pick: ${error.message}`);
  return data ? mapPick(data) : null;
}

export async function upsertPick(input: Partial<Pick> & { id?: string }) {
  const sb = createServiceClient();
  const row: Partial<Database["public"]["Tables"]["picks"]["Insert"]> = {};
  if (input.sport !== undefined) row.sport = input.sport;
  if (input.league !== undefined) row.league = input.league;
  if (input.homeTeam !== undefined) row.home_team = input.homeTeam;
  if (input.awayTeam !== undefined) row.away_team = input.awayTeam;
  if (input.kickoffAt !== undefined) row.kickoff_at = input.kickoffAt;
  if (input.market !== undefined) row.market = input.market;
  if (input.tip !== undefined) row.tip = input.tip;
  if (input.odds !== undefined) row.odds = input.odds;
  if (input.confidence !== undefined) row.confidence = input.confidence;
  if (input.isVIP !== undefined) row.is_vip = input.isVIP;
  if (input.status !== undefined) row.status = input.status;
  if ("publishedAt" in input) {
    row.published_at = input.publishedAt ? input.publishedAt : null;
  }
  if ("settledAt" in input) row.settled_at = input.settledAt;
  if ("resultNote" in input) row.result_note = input.resultNote;

  const query = input.id
    ? sb.from("picks").update(row).eq("id", input.id)
    : sb.from("picks").insert(row as Database["public"]["Tables"]["picks"]["Insert"]);
  const { data, error } = await query.select().single();
  if (error) throw new Error(`Failed to save pick: ${error.message}`);
  return mapPick(data);
}

export async function settlePick(
  pickId: string,
  status: Exclude<PickStatus, "pending">,
  adminId: string,
  resultNote?: string,
): Promise<Pick | null> {
  const sb = createServiceClient();
  // The security-definer RPC sets mv.admin_id inside the same transaction so
  // the append-only audit trigger records the acting admin. Fall back to a
  // direct update if the RPC has not been installed yet.
  const rpc = await sb.rpc("mv_settle_pick", {
    p_pick_id: pickId,
    p_status: status,
    p_admin_id: adminId,
    p_result_note: resultNote ?? null,
  });
  if (!rpc.error && rpc.data) {
    return mapPick(rpc.data as unknown as PickRow);
  }
  if (rpc.error && rpc.error.code !== "PGRST202") {
    throw new Error(`Failed to settle pick: ${rpc.error.message}`);
  }
  const { data, error } = await sb
    .from("picks")
    .update({
      status,
      settled_at: new Date().toISOString(),
      ...(resultNote !== undefined ? { result_note: resultNote } : {}),
    })
    .eq("id", pickId)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to settle pick: ${error.message}`);
  return data ? mapPick(data) : null;
}

export async function createPendingSubscription(
  userId: string,
  planId: string,
  paymentRef: string,
): Promise<Subscription> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("subscriptions")
    .insert({
      user_id: userId,
      plan_id: planId,
      status: "pending",
      payment_ref: paymentRef,
      provider: "flutterwave",
    })
    .select()
    .single();
  if (error) throw new Error(`Failed to start subscription: ${error.message}`);
  return mapSubscription(data);
}

export async function activateSubscriptionByPaymentRef(
  paymentRef: string,
): Promise<Subscription | null> {
  const sb = createServiceClient();
  const { data: sub, error } = await sb
    .from("subscriptions")
    .select("*")
    .eq("payment_ref", paymentRef)
    .maybeSingle();
  if (error) throw new Error(`Failed to load subscription: ${error.message}`);
  if (!sub) return null;
  // Strict idempotency: a repeated webhook never re-activates or shifts dates.
  if (sub.processed_at || sub.status === "refunded") {
    return mapSubscription(sub);
  }

  const { data: plan } = await sb
    .from("plans")
    .select("duration_days")
    .eq("id", sub.plan_id)
    .maybeSingle();
  const starts = new Date();
  const ends = new Date(starts);
  ends.setDate(ends.getDate() + (plan?.duration_days ?? 7));
  const nowIso = starts.toISOString();

  const { data: updated, error: updateError } = await sb
    .from("subscriptions")
    .update({
      status: "active",
      starts_at: nowIso,
      ends_at: ends.toISOString(),
      processed_at: nowIso,
    })
    .eq("id", sub.id)
    .is("processed_at", null)
    .select()
    .maybeSingle();
  if (updateError) {
    throw new Error(`Failed to activate subscription: ${updateError.message}`);
  }
  return mapSubscription(updated ?? sub);
}

export async function setSubscriptionStatus(
  id: string,
  status: SubscriptionStatus,
): Promise<Subscription | null> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("subscriptions")
    .update({ status })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to update subscription: ${error.message}`);
  return data ? mapSubscription(data) : null;
}

export function getFaqs() {
  return seedFaqs;
}

export async function getPlans(): Promise<Plan[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("plans")
    .select("*")
    .eq("active", true)
    .order("id", { ascending: true });
  if (error) throw new Error(`Failed to load plans: ${error.message}`);
  return (data ?? []).map(mapPlan);
}

export async function getAllPlans(): Promise<Plan[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("plans")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw new Error(`Failed to load plans: ${error.message}`);
  return (data ?? []).map(mapPlan);
}

export async function setPlanActive(
  planId: string,
  active: boolean,
): Promise<Plan | null> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("plans")
    .update({ active })
    .eq("id", planId)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to update plan: ${error.message}`);
  return data ? mapPlan(data) : null;
}

export async function getAnnouncement(): Promise<string | null> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("site_content")
    .select("value")
    .eq("key", "announcement")
    .maybeSingle();
  if (error) throw new Error(`Failed to load announcement: ${error.message}`);
  return data?.value ?? null;
}

export async function setAnnouncement(
  text: string | null,
): Promise<string | null> {
  const value = text?.trim() ? text.trim().slice(0, 240) : null;
  const sb = createServiceClient();
  const { error } = await sb
    .from("site_content")
    .upsert({ key: "announcement", value }, { onConflict: "key" });
  if (error) throw new Error(`Failed to save announcement: ${error.message}`);
  return value;
}

export async function getAudits(): Promise<SettlementAudit[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("settlement_audit")
    .select("*")
    .order("settled_at", { ascending: false });
  if (error) throw new Error(`Failed to load audit trail: ${error.message}`);
  return (data ?? []).map(mapAudit);
}

export async function getSubscriptionsForUser(
  userId: string,
): Promise<Subscription[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load subscriptions: ${error.message}`);
  return (data ?? []).map(mapSubscription);
}

export async function getActiveSubscriptionForUser(
  userId: string,
): Promise<Subscription | null> {
  const sb = createServiceClient();
  const nowIso = new Date().toISOString();
  const { data, error } = await sb
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .or(`ends_at.is.null,ends_at.gt.${nowIso}`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Failed to load active subscription: ${error.message}`);
  return data ? mapSubscription(data) : null;
}

export async function getSubscriptionStats() {
  const sb = createServiceClient();
  const nowIso = new Date().toISOString();
  const [activeRes, pendingRes, plansRes] = await Promise.all([
    sb
      .from("subscriptions")
      .select("plan_id")
      .eq("status", "active")
      .or(`ends_at.is.null,ends_at.gt.${nowIso}`),
    sb
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    sb.from("plans").select("id, price, currency"),
  ]);
  if (activeRes.error || pendingRes.error || plansRes.error) {
    throw new Error("Failed to load subscription stats");
  }
  const planMap = new Map((plansRes.data ?? []).map((p) => [p.id, p]));
  const activeRows = activeRes.data ?? [];
  const revenue = activeRows.reduce((sum, s) => {
    const plan = planMap.get(s.plan_id);
    return sum + Number(plan?.price ?? 0);
  }, 0);
  const firstCurrency = activeRows[0]
    ? planMap.get(activeRows[0].plan_id)?.currency
    : undefined;
  return {
    activeCount: activeRows.length,
    pendingCount: pendingRes.count ?? 0,
    revenue,
    currency: firstCurrency ?? "USD",
  };
}

export async function getAllSubscriptions(): Promise<Subscription[]> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("subscriptions")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load subscriptions: ${error.message}`);
  return (data ?? []).map(mapSubscription);
}

export async function getSubscriptionByPaymentRef(
  paymentRef: string,
): Promise<Subscription | null> {
  const sb = createServiceClient();
  const { data, error } = await sb
    .from("subscriptions")
    .select("*")
    .eq("payment_ref", paymentRef)
    .maybeSingle();
  if (error) throw new Error(`Failed to load subscription: ${error.message}`);
  return data ? mapSubscription(data) : null;
}
