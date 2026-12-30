import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Responsible Gambling" };

export default function ResponsibleGamblingPage() {
  return (
    <LegalDoc title="Responsible Gambling" updated="30 December 2026">
      <p>
        Match Vertex provides football analysis and informational selections for
        entertainment. We are not a bookmaker, do not accept wagers, and never
        guarantee outcomes. All content is intended for adults aged 18 and over.
      </p>
      <p>
        Betting involves risk. Only stake money you can afford to lose, set a
        budget before you start, and never chase losses. Take breaks and avoid
        betting when under stress or the influence of alcohol or medication.
      </p>
      <p>
        Warning signs include betting more than intended, hiding betting
        activity, or relying on betting to solve financial problems. If any of
        these apply to you, consider pausing and seeking independent support:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Gamblers Anonymous — <a href="https://www.gamblersanonymous.org/" target="_blank" rel="noopener noreferrer" className="text-accent underline">gamblersanonymous.org</a></li>
        <li>BeGambleAware — <a href="https://www.begambleaware.org/" target="_blank" rel="noopener noreferrer" className="text-accent underline">begambleaware.org</a></li>
        <li>GamCare — <a href="https://www.gamcare.org.uk/" target="_blank" rel="noopener noreferrer" className="text-accent underline">gamcare.org.uk</a></li>
      </ul>
      <p>{brand.disclaimer}</p>
    </LegalDoc>
  );
}
