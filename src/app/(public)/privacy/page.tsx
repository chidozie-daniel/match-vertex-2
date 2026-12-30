import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" updated="30 December 2026">
      <p>
        Match Vertex collects only the information needed to run your account and
        deliver VIP access: your email address or phone/contact handle, your
        session cookie, and subscription records (plan, payment reference, status
        and access dates).
      </p>
      <p>
        Payments are processed by our payment provider. We do not store card
        numbers or Mobile Money PINs. Payment confirmation is delivered to our
        server by a signed webhook and matched to your subscription reference.
      </p>
      <p>
        We do not sell your personal information. We use session cookies strictly
        to keep you signed in. Analytics, if enabled, is limited to aggregate
        product metrics and never includes payment credentials.
      </p>
      <p>
        To request access to, correction of, or deletion of your account data,
        contact <a href={`mailto:${brand.contact.email}`} className="text-accent underline">{brand.contact.email}</a> or
        use the Direct WhatsApp channel on our Contact page. We may retain
        subscription and settlement records where required for accounting or
        dispute resolution.
      </p>
    </LegalDoc>
  );
}
