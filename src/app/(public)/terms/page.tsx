import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <LegalDoc title="Terms and Conditions" updated="30 December 2026">
      <p>
        By using Match Vertex you agree to these terms. Match Vertex provides
        football analysis and informational selections for entertainment. We do
        not operate as a bookmaker and do not accept wagers on this website.
      </p>
      <p>
        VIP membership grants time-limited access to exclusive on-site content
        after successful payment verification. Memberships are personal and
        non-transferable.
      </p>
      <p>
        Football outcomes are uncertain. Nothing on this site constitutes a
        guarantee of profit or a solicitation to gamble irresponsibly. You must
        be 18 years or older to use our services.
      </p>
      <p>
        We may update these terms; the date above reflects the latest revision.
        Continued use after changes constitutes acceptance.
      </p>
    </LegalDoc>
  );
}
