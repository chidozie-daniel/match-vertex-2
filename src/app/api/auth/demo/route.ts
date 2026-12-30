import { z } from "zod";
import { loginAs } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const schema = z.object({ role: z.enum(["member", "admin"]) });

export async function POST(request: Request) {
  if (process.env.DEMO_AUTH === "false" || isSupabaseConfigured()) {
    return Response.json({ error: "Demo sign-in is disabled" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid role" }, { status: 400 });
  }
  const user = await loginAs(parsed.data.role);
  if (!user) return Response.json({ error: "Demo account unavailable" }, { status: 500 });
  return Response.json({ id: user.id, role: user.role });
}
