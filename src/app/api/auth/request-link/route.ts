import { cookies } from "next/headers";
import { z } from "zod";
import { NEXT_COOKIE } from "@/lib/auth";
import { createLoginChallenge } from "@/lib/data/demo-store";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeNextPath } from "@/lib/utils";

const schema = z.object({
  contact: z.string().trim().min(3, "Enter an email or phone number").max(160),
  next: z.string().optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const contact = parsed.data.contact.trim();
  const next = safeNextPath(parsed.data.next);

  if (isSupabaseConfigured()) {
    if (!contact.includes("@")) {
      return Response.json(
        { error: "Enter an email address to receive your sign-in link" },
        { status: 400 },
      );
    }
    const origin = new URL(request.url).origin;
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: contact.toLowerCase(),
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    const jar = await cookies();
    jar.set(NEXT_COOKIE, next, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.FORCE_SECURE_COOKIES === "true",
      path: "/",
      maxAge: 60 * 10,
    });
    return Response.json({
      emailed: true,
      message: "Check your inbox for a one-time sign-in link.",
    });
  }

  const token = createLoginChallenge(contact);
  const magicLink = `/auth/callback?token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`;

  // Local/demo delivery: no email provider is configured yet, so the one-time
  // link is returned to the client rather than sent to an external service.
  return Response.json({ magicLink });
}
