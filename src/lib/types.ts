export type PickStatus = "pending" | "won" | "lost" | "void";
export type SubscriptionStatus =
  | "pending"
  | "active"
  | "expired"
  | "failed"
  | "refunded";
export type UserRole = "member" | "admin";

export interface Pick {
  id: string;
  sport: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  market: string;
  tip: string;
  odds: number;
  confidence: number;
  isVIP: boolean;
  status: PickStatus;
  publishedAt: string | null;
  settledAt: string | null;
  resultNote: string | null;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  currency: string;
  durationDays: number;
  features: string[];
  active: boolean;
  popular?: boolean;
}

export interface Profile {
  id: string;
  email: string;
  contact: string;
  role: UserRole;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  startsAt: string | null;
  endsAt: string | null;
  paymentRef: string;
  provider: string;
  createdAt: string;
}

export interface SettlementAudit {
  id: string;
  pickId: string;
  previousStatus: PickStatus;
  newStatus: PickStatus;
  adminId: string | null;
  settledAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PublicPickView extends Omit<Pick, "tip" | "market"> {
  tip: string | null;
  market: string | null;
  locked: boolean;
}
