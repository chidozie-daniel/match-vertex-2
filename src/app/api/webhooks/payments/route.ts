import { revalidateCatalogData } from "@/lib/cache-tags";
import { setSubscriptionStatus } from "@/lib/data/store";
import {
  activatePayment,
  getCheckoutSubscription,
  verifyFlutterwaveSignature,
} from "@/lib/payments";

type FlutterwaveEvent = {
  event?: string;
  data?: {
    tx_ref?: string;
    status?: string;
    id?: number | string;
  };
};

/**
 * Flutterwave webhook: verifies the `verif-hash` HMAC signature, matches
 * `tx_ref` to a pending subscription, and activates entitlement idempotently.
 * Fails closed when the webhook secret is not configured.
 */
export async function POST(request: Request) {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("verif-hash");
  if (!verifyFlutterwaveSignature(rawBody, signature, secret)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: FlutterwaveEvent;
  try {
    payload = JSON.parse(rawBody) as FlutterwaveEvent;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const paymentRef = payload.data?.tx_ref;
  if (!paymentRef) {
    return Response.json({ error: "Missing tx_ref" }, { status: 400 });
  }

  const existing = await getCheckoutSubscription(paymentRef);
  if (!existing) {
    return Response.json({ error: "Unknown payment reference" }, { status: 404 });
  }

  const status = (payload.data?.status ?? "").toLowerCase();
  if (status === "successful") {
    await activatePayment(paymentRef);
  } else if (existing.status === "pending" && status === "failed") {
    await setSubscriptionStatus(existing.id, "failed");
    revalidateCatalogData();
  }

  return Response.json({ status: "ok" });
}
