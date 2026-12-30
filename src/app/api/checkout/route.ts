import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getPlans } from "@/lib/data/store";
import { startCheckout } from "@/lib/payments";

const schema = z.object({ planId: z.string().min(1) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { error: "Sign in before starting checkout", loginRequired: true },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Select a valid plan" }, { status: 400 });
  }

  const plans = await getPlans();
  const plan = plans.find((p) => p.id === parsed.data.planId);
  if (!plan) {
    return Response.json({ error: "Plan not found or inactive" }, { status: 404 });
  }

  try {
    const checkout = await startCheckout(user, plan);
    return Response.json(checkout);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Payment provider error" },
      { status: 502 },
    );
  }
}
