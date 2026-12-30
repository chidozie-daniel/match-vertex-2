import { z } from "zod";
import { revalidateCatalogData } from "@/lib/cache-tags";
import { getCurrentUser } from "@/lib/auth";
import { setSubscriptionStatus } from "@/lib/data/store";
import {
  activatePayment,
  getCheckoutSubscription,
  isFlutterwaveConfigured,
} from "@/lib/payments";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const schema = z.object({
  paymentRef: z.string().min(1),
  outcome: z.enum(["successful", "failed"]),
});

/** Local simulated gateway — disabled as soon as Flutterwave keys are configured. */
export async function POST(request: Request) {
  if (isFlutterwaveConfigured() || isSupabaseConfigured()) {
    return Response.json(
      { error: "Demo checkout is only available in local preview mode" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Sign in first" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const sub = await getCheckoutSubscription(parsed.data.paymentRef);
  if (!sub || (sub.userId !== user.id && user.role !== "admin")) {
    return Response.json({ error: "Checkout reference not found" }, { status: 404 });
  }
  if (sub.status !== "pending") {
    return Response.json({ status: sub.status });
  }

  if (parsed.data.outcome === "failed") {
    await setSubscriptionStatus(sub.id, "failed");
    revalidateCatalogData();
    return Response.json({ status: "failed" });
  }

  const activated = await activatePayment(sub.paymentRef);
  return Response.json({ status: activated?.status ?? "active" });
}
