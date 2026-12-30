import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import {
  destroySession,
  ensureDemoUser,
  getSessionUser,
} from "@/lib/data/demo-store";
import {
  createSession,
  getProfile,
  hasActiveSubscription,
} from "@/lib/data/store";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Profile } from "@/lib/types";

export const SESSION_COOKIE = "mv_session";
export const NEXT_COOKIE = "mv_next";

export async function getCurrentUser(): Promise<Profile | null> {
  // Defer session reads out of the prerendered static shell.
  await io();
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return getProfile(user.id);
  }
  const jar = await cookies();
  return getSessionUser(jar.get(SESSION_COOKIE)?.value);
}

export async function getEntitlement() {
  const user = await getCurrentUser();
  const entitled =
    !!user && (user.role === "admin" || (await hasActiveSubscription(user.id)));
  return { user, entitled };
}

export async function requireUser(next = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (user.role !== "admin") redirect("/dashboard?error=admin_only");
  return user;
}

/** Demo-mode session helper; Supabase Auth manages its own cookies. */
export async function setSessionForUser(userId: string) {
  const token = await createSession(userId);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.FORCE_SECURE_COOKIES === "true",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return getProfile(userId);
}

export async function loginAs(role: "member" | "admin") {
  if (isSupabaseConfigured()) return null;
  const user = ensureDemoUser(role);
  return setSessionForUser(user.id);
}

export async function logout() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } else {
    const jar = await cookies();
    destroySession(jar.get(SESSION_COOKIE)?.value);
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(NEXT_COOKIE);
}
