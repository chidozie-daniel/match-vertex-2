import crypto from "node:crypto";
import { revalidateCatalogData } from "@/lib/cache-tags";
import {
  activateSubscriptionByPaymentRef,
  createPendingSubscription,
  getSubscriptionByPaymentRef,
} from "@/lib/data/store";
import type { Plan, Profile, Subscription } from "@/lib/types";

/** Verify Flutterwave's `verif-hash` header against the raw request body. */
export function verifyFlutterwaveSignature(
  rawBody: string,
  hashHeader: string | null,
  secret: string | undefined,
) {
  if (!secret || !hashHeader) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const actual = Buffer.from(hashHeader, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  return actual.length === wanted.length && crypto.timingSafeEqual(actual, wanted);
}

export function newPaymentRef() {
  return `MV-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomUUID()
    .slice(0, 8)
    .toUpperCase()}`;
}

export function isFlutterwaveConfigured() {
  return !!(
    process.env.FLUTTERWAVE_SECRET_KEY && process.env.FLUTTERWAVE_PUBLIC_KEY
  );
}

export async function startCheckout(user: Profile, plan: Plan) {
  const paymentRef = newPaymentRef();
  await createPendingSubscription(user.id, plan.id, paymentRef);

  if (!isFlutterwaveConfigured()) {
    return { paymentRef, redirectUrl: `/checkout/${paymentRef}` };
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const response = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
    },
    body: JSON.stringify({
      tx_ref: paymentRef,
      amount: plan.price,
      currency: plan.currency,
      redirect_url: `${baseUrl}/checkout/verify?ref=${encodeURIComponent(paymentRef)}`,
      customer: {
        email: user.email || "member@matchvertex.com",
        phonenumber: user.contact,
        name: user.email || user.contact,
      },
      customizations: {
        title: "Match Vertex VIP",
        description: `${plan.name} — ${plan.durationDays}-day access`,
      },
    }),
  });

  const data = (await response.json()) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  };
  if (!response.ok || data.status !== "success" || !data.data?.link) {
    throw new Error(data.message || "Could not start Flutterwave checkout");
  }
  return { paymentRef, redirectUrl: data.data.link };
}

/** Single idempotent activation path used by both webhook and local demo checkout. */
export async function activatePayment(
  paymentRef: string,
): Promise<Subscription | null> {
  const sub = await activateSubscriptionByPaymentRef(paymentRef);
  if (sub) revalidateCatalogData();
  return sub;
}

export async function getCheckoutSubscription(paymentRef: string) {
  return await getSubscriptionByPaymentRef(paymentRef);
}
