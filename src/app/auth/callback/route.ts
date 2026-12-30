import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { NEXT_COOKIE, setSessionForUser } from "@/lib/auth";
import { consumeLoginChallenge } from "@/lib/data/demo-store";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeNextPath } from "@/lib/utils";

export async function GET(request: Request) {
  const url = new URL(request.url);

  if (isSupabaseConfigured()) {
    const code = url.searchParams.get("code");
    const jar = await cookies();
    const next = safeNextPath(
      jar.get(NEXT_COOKIE)?.value ?? url.searchParams.get("next"),
    );
    jar.delete(NEXT_COOKIE);
    if (!code) {
      return NextResponse.redirect(
        new URL("/login?error=expired_link", request.url),
      );
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        new URL("/login?error=expired_link", request.url),
      );
    }
    return NextResponse.redirect(new URL(next, request.url));
  }

  const token = url.searchParams.get("token");
  const profile = token ? consumeLoginChallenge(token) : null;

  if (!profile) {
    return NextResponse.redirect(
      new URL("/login?error=expired_link", request.url),
    );
  }

  await setSessionForUser(profile.id);
  const next = safeNextPath(url.searchParams.get("next"));
  return NextResponse.redirect(new URL(next, request.url));
}
