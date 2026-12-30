import {
  seedAdmin,
  seedFaqs,
  seedMember,
  seedPicks,
  seedPlans,
  seedSubscriptions,
} from "@/lib/data/seed";
import type {
  Pick,
  PickStatus,
  Plan,
  Profile,
  PublicPickView,
  SettlementAudit,
  Subscription,
  SubscriptionStatus,
} from "@/lib/types";

type LoginChallenge = {
  token: string;
  contact: string;
  createdAt: number;
  used: boolean;
};

type Store = {
  picks: Pick[];
  plans: Plan[];
  profiles: Profile[];
  subscriptions: Subscription[];
  audits: SettlementAudit[];
  sessions: Record<string, string>; // token -> userId
  challenges: Record<string, LoginChallenge>;
  processedPayments: Record<string, string>; // paymentRef -> activation timestamp
  announcement: string | null;
};

const globalKey = "__matchvertex_store__";

function createStore(): Store {
  return {
    picks: structuredClone(seedPicks),
    plans: structuredClone(seedPlans),
    profiles: [structuredClone(seedAdmin), structuredClone(seedMember)],
    subscriptions: structuredClone(seedSubscriptions),
    audits: [],
    sessions: {},
    challenges: {},
    processedPayments: {},
    announcement: null,
  };
}

export function getStore(): Store {
  const g = globalThis as typeof globalThis & { [globalKey]?: Store };
  if (!g[globalKey]) g[globalKey] = createStore();
  return g[globalKey];
}

export function resetStore() {
  const g = globalThis as typeof globalThis & { [globalKey]?: Store };
  g[globalKey] = createStore();
}

export function redactPick(pick: Pick, entitled: boolean): PublicPickView {
  if (!pick.isVIP || entitled) {
    return { ...pick, locked: false };
  }
  return {
    ...pick,
    tip: null,
    market: "VIP exclusive",
    locked: true,
  };
}

export function hasActiveSubscription(userId: string | null | undefined) {
  if (!userId) return false;
  const now = Date.now();
  return getStore().subscriptions.some(
    (s) =>
      s.userId === userId &&
      s.status === "active" &&
      (!s.endsAt || new Date(s.endsAt).getTime() > now),
  );
}

export function getProfile(userId: string | null | undefined) {
  if (!userId) return null;
  return getStore().profiles.find((p) => p.id === userId) ?? null;
}

export function getSessionUser(token: string | undefined | null) {
  if (!token) return null;
  const userId = getStore().sessions[token];
  return getProfile(userId);
}

export function createSession(userId: string) {
  const token = `sess_${crypto.randomUUID()}`;
  getStore().sessions[token] = userId;
  return token;
}

export function listPublishedPicks(entitled: boolean) {
  return getStore()
    .picks.filter((p) => p.publishedAt)
    .sort(
      (a, b) =>
        new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime(),
    )
    .map((p) => redactPick(p, entitled));
}

export function listTodayPicks(entitled: boolean) {
  const today = new Date().toISOString().slice(0, 10);
  return listPublishedPicks(entitled).filter((p) =>
    p.kickoffAt.startsWith(today),
  );
}

export function listSettledPicks() {
  return getStore()
    .picks.filter((p) => p.status !== "pending" && p.settledAt)
    .sort(
      (a, b) =>
        new Date(b.settledAt!).getTime() - new Date(a.settledAt!).getTime(),
    );
}

export function getAllPicks() {
  return [...getStore().picks].sort(
    (a, b) =>
      new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime(),
  );
}

export function getPickById(id: string) {
  return getStore().picks.find((p) => p.id === id) ?? null;
}

export function getAllProfiles() {
  return [...getStore().profiles];
}

export function upsertPick(input: Partial<Pick> & { id?: string }) {
  const store = getStore();
  if (input.id) {
    const idx = store.picks.findIndex((p) => p.id === input.id);
    if (idx >= 0) {
      store.picks[idx] = { ...store.picks[idx], ...input } as Pick;
      return store.picks[idx];
    }
  }
  const pick: Pick = {
    id: input.id ?? `pk_${crypto.randomUUID().slice(0, 8)}`,
    sport: input.sport ?? "football",
    league: input.league ?? "",
    homeTeam: input.homeTeam ?? "",
    awayTeam: input.awayTeam ?? "",
    kickoffAt: input.kickoffAt ?? new Date().toISOString(),
    market: input.market ?? "",
    tip: input.tip ?? "",
    odds: input.odds ?? 1.5,
    confidence: input.confidence ?? 60,
    isVIP: input.isVIP ?? false,
    status: input.status ?? "pending",
    publishedAt: input.publishedAt ?? new Date().toISOString(),
    settledAt: input.settledAt ?? null,
    resultNote: input.resultNote ?? null,
  };
  store.picks.unshift(pick);
  return pick;
}

export function settlePick(
  pickId: string,
  status: Exclude<PickStatus, "pending">,
  adminId: string,
  resultNote?: string,
) {
  const store = getStore();
  const pick = store.picks.find((p) => p.id === pickId);
  if (!pick) throw new Error("Pick not found");
  const previous = pick.status;
  pick.status = status;
  pick.settledAt = new Date().toISOString();
  pick.resultNote = resultNote ?? pick.resultNote;
  store.audits.push({
    id: `aud_${crypto.randomUUID().slice(0, 8)}`,
    pickId,
    previousStatus: previous,
    newStatus: status,
    adminId,
    settledAt: pick.settledAt,
  });
  return pick;
}

export function createPendingSubscription(
  userId: string,
  planId: string,
  paymentRef: string,
) {
  const sub: Subscription = {
    id: `sub_${crypto.randomUUID().slice(0, 8)}`,
    userId,
    planId,
    status: "pending",
    startsAt: null,
    endsAt: null,
    paymentRef,
    provider: "flutterwave",
    createdAt: new Date().toISOString(),
  };
  getStore().subscriptions.push(sub);
  return sub;
}

export function activateSubscriptionByPaymentRef(paymentRef: string) {
  const store = getStore();
  // Strict idempotency: a repeated webhook never re-activates or shifts dates.
  if (store.processedPayments[paymentRef]) {
    return store.subscriptions.find((s) => s.paymentRef === paymentRef) ?? null;
  }
  const sub = store.subscriptions.find((s) => s.paymentRef === paymentRef);
  if (!sub) return null;
  if (sub.status === "refunded") return sub;
  const plan = store.plans.find((p) => p.id === sub.planId);
  const starts = new Date();
  const ends = new Date(starts);
  ends.setDate(ends.getDate() + (plan?.durationDays ?? 7));
  sub.status = "active";
  sub.startsAt = starts.toISOString();
  sub.endsAt = ends.toISOString();
  store.processedPayments[paymentRef] = starts.toISOString();
  return sub;
}

export function setSubscriptionStatus(
  id: string,
  status: SubscriptionStatus,
) {
  const sub = getStore().subscriptions.find((s) => s.id === id);
  if (!sub) return null;
  sub.status = status;
  return sub;
}

export function getFaqs() {
  return seedFaqs;
}

export function getPlans() {
  return getStore().plans.filter((p) => p.active);
}

export function getAllPlans() {
  return getStore().plans;
}

export function setPlanActive(planId: string, active: boolean) {
  const plan = getStore().plans.find((p) => p.id === planId);
  if (!plan) return null;
  plan.active = active;
  return plan;
}

export function getAnnouncement() {
  return getStore().announcement;
}

export function setAnnouncement(text: string | null) {
  getStore().announcement = text?.trim() ? text.trim().slice(0, 240) : null;
  return getStore().announcement;
}

export function getAudits() {
  return [...getStore().audits].sort(
    (a, b) => new Date(b.settledAt).getTime() - new Date(a.settledAt).getTime(),
  );
}

export function getSubscriptionsForUser(userId: string) {
  return getStore()
    .subscriptions.filter((s) => s.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function getActiveSubscriptionForUser(userId: string) {
  const now = Date.now();
  return (
    getStore().subscriptions.find(
      (s) =>
        s.userId === userId &&
        s.status === "active" &&
        (!s.endsAt || new Date(s.endsAt).getTime() > now),
    ) ?? null
  );
}

export function getSubscriptionStats() {
  const store = getStore();
  const now = Date.now();
  const activeSubs = store.subscriptions.filter(
    (s) =>
      s.status === "active" &&
      (!s.endsAt || new Date(s.endsAt).getTime() > now),
  );
  const revenue = activeSubs.reduce((total, s) => {
    const plan = store.plans.find((p) => p.id === s.planId);
    return total + (plan?.price ?? 0);
  }, 0);
  const currency = activeSubs[0]
    ? store.plans.find((p) => p.id === activeSubs[0].planId)?.currency ?? "USD"
    : "USD";
  return {
    activeCount: activeSubs.length,
    pendingCount: store.subscriptions.filter((s) => s.status === "pending")
      .length,
    revenue,
    currency,
  };
}

export function getAllSubscriptions() {
  return [...getStore().subscriptions].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getSubscriptionByPaymentRef(paymentRef: string) {
  return getStore().subscriptions.find((s) => s.paymentRef === paymentRef) ?? null;
}

export function ensureDemoUser(role: "member" | "admin" = "member") {
  return role === "admin" ? seedAdmin : seedMember;
}

export function findProfileByContact(contact: string) {
  const normalized = contact.trim().toLowerCase();
  return (
    getStore().profiles.find(
      (p) => p.email.toLowerCase() === normalized || p.contact === normalized,
    ) ?? null
  );
}

export function createMemberProfile(contact: string) {
  const store = getStore();
  const existing = findProfileByContact(contact);
  if (existing) return existing;
  const isEmail = contact.includes("@");
  const profile: Profile = {
    id: `user_${crypto.randomUUID().slice(0, 8)}`,
    email: isEmail ? contact.trim().toLowerCase() : "",
    contact: contact.trim(),
    role: "member",
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return profile;
}

/** One-time magic-link / OTP challenge (demo delivery: shown on screen). */
export function createLoginChallenge(contact: string) {
  const store = getStore();
  const token = `otp_${crypto.randomUUID()}`;
  store.challenges[token] = {
    token,
    contact: contact.trim(),
    createdAt: Date.now(),
    used: false,
  };
  // Keep the challenge table bounded.
  for (const [key, value] of Object.entries(store.challenges)) {
    if (Date.now() - value.createdAt > 15 * 60 * 1000) {
      delete store.challenges[key];
    }
  }
  return token;
}

export function consumeLoginChallenge(token: string) {
  const store = getStore();
  const challenge = store.challenges[token];
  if (!challenge || challenge.used) return null;
  if (Date.now() - challenge.createdAt > 15 * 60 * 1000) return null;
  challenge.used = true;
  return createMemberProfile(challenge.contact);
}

export function destroySession(token: string | undefined | null) {
  if (!token) return;
  delete getStore().sessions[token];
}
