import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPage() {
  return (
    <LegalDoc title="Refund Policy" updated="30 December 2026">
      <p>
        VIP membership grants access to exclusive on-site analysis for a fixed
        period. Because digital content is delivered immediately after payment
        confirmation, access is non-refundable once VIP content has been
        unlocked, except where required by applicable law or where a payment was
        charged in error.
      </p>
      <p>
        If you were charged twice, paid for a plan that was not activated, or
        experienced a verified provider failure, contact support with your
        payment reference within 72 hours. We will verify the transaction against
        our subscription and payment logs and, where confirmed, restore access or
        arrange a refund through the original payment method.
      </p>
      <p>
        Admin staff can revoke or refund access manually for verified disputes;
        every settlement and access change is logged. No refund is conditional
        on betting outcomes — football results are never guaranteed.
      </p>
      <p>
        Reach us at <a href={`mailto:${brand.contact.email}`} className="text-accent underline">{brand.contact.email}</a> or via
        Direct WhatsApp on the Contact page.
      </p>
    </LegalDoc>
  );
}
