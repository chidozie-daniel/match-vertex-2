import * as demo from "@/lib/data/demo-store";
import * as supa from "@/lib/data/supabase-store";
import { isSupabaseConfigured } from "@/lib/supabase/env";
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

/**
 * Runtime data facade. When Supabase env vars are present, all reads and
 * writes go to Postgres (RLS + server-side checks); otherwise the in-memory
 * demo store is used for local preview.
 */
function backend() {
  return isSupabaseConfigured() ? supa : demo;
}

export const redactPick = demo.redactPick;
export const getFaqs = demo.getFaqs;
export const ensureDemoUser = demo.ensureDemoUser;

export async function hasActiveSubscription(
  userId: string | null | undefined,
): Promise<boolean> {
  return backend().hasActiveSubscription(userId);
}

export async function getProfile(
  userId: string | null | undefined,
): Promise<Profile | null> {
  return backend().getProfile(userId);
}

export async function getSessionUser(
  token: string | undefined | null,
): Promise<Profile | null> {
  return demo.getSessionUser(token);
}

export async function createSession(userId: string): Promise<string> {
  return demo.createSession(userId);
}

export async function destroySession(
  token: string | undefined | null,
): Promise<void> {
  return demo.destroySession(token);
}

export async function listPublishedPicks(
  entitled: boolean,
): Promise<PublicPickView[]> {
  return backend().listPublishedPicks(entitled);
}

export async function listTodayPicks(
  entitled: boolean,
): Promise<PublicPickView[]> {
  return backend().listTodayPicks(entitled);
}

export async function listSettledPicks(): Promise<Pick[]> {
  return backend().listSettledPicks();
}

export async function getAllPicks(): Promise<Pick[]> {
  return backend().getAllPicks();
}

export async function getPickById(id: string): Promise<Pick | null> {
  return backend().getPickById(id);
}

export async function getAllProfiles(): Promise<Profile[]> {
  return backend().getAllProfiles();
}

export async function upsertPick(
  input: Partial<Pick> & { id?: string },
): Promise<Pick> {
  return backend().upsertPick(input);
}

export async function settlePick(
  pickId: string,
  status: Exclude<PickStatus, "pending">,
  adminId: string,
  resultNote?: string,
): Promise<Pick | null> {
  return backend().settlePick(pickId, status, adminId, resultNote);
}

export async function createPendingSubscription(
  userId: string,
  planId: string,
  paymentRef: string,
): Promise<Subscription> {
  return backend().createPendingSubscription(userId, planId, paymentRef);
}

export async function activateSubscriptionByPaymentRef(
  paymentRef: string,
): Promise<Subscription | null> {
  return backend().activateSubscriptionByPaymentRef(paymentRef);
}

export async function setSubscriptionStatus(
  id: string,
  status: SubscriptionStatus,
): Promise<Subscription | null> {
  return backend().setSubscriptionStatus(id, status);
}

export async function getPlans(): Promise<Plan[]> {
  return backend().getPlans();
}

export async function getAllPlans(): Promise<Plan[]> {
  return backend().getAllPlans();
}

export async function setPlanActive(
  planId: string,
  active: boolean,
): Promise<Plan | null> {
  return backend().setPlanActive(planId, active);
}

export async function getAnnouncement(): Promise<string | null> {
  return backend().getAnnouncement();
}

export async function setAnnouncement(
  text: string | null,
): Promise<string | null> {
  return backend().setAnnouncement(text);
}

export async function getAudits(): Promise<SettlementAudit[]> {
  return backend().getAudits();
}

export async function getSubscriptionsForUser(
  userId: string,
): Promise<Subscription[]> {
  return backend().getSubscriptionsForUser(userId);
}

export async function getActiveSubscriptionForUser(
  userId: string,
): Promise<Subscription | null> {
  return backend().getActiveSubscriptionForUser(userId);
}

export async function getSubscriptionStats() {
  return backend().getSubscriptionStats();
}

export async function getAllSubscriptions(): Promise<Subscription[]> {
  return backend().getAllSubscriptions();
}

export async function getSubscriptionByPaymentRef(
  paymentRef: string,
): Promise<Subscription | null> {
  return backend().getSubscriptionByPaymentRef(paymentRef);
}
