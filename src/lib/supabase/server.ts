import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { Database } from "@/lib/supabase/types";

/** Request-scoped Supabase client carrying the signed-in user's session. */
export async function createClient() {
  await io();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase server client is not configured");
  }
  const jar = await cookies();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return jar.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          jar.set(name, value, options);
        }
      },
    },
  });
}

/**
 * Privileged service-role client for server-only paths: signed webhook
 * activation, admin writes that require bypassing RLS, and background jobs.
 * Never import from a Client Component.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase service client is not configured");
  }
  return createServerClient<Database>(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}
