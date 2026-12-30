import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn who Match Vertex is, how we analyse matches, and how we build a transparent football community.",
};

export default function AboutPage() {
  return (
    <div className="section-pad">
      <div className="container-mv max-w-3xl">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">About Match Vertex</h1>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-muted">
            <p>
              Match Vertex is a football analysis and prediction platform
              dedicated to providing football enthusiasts with researched match
              selections, statistical insights and daily football information.
            </p>
            <p>
              Our approach focuses on analysing match statistics, team
              performance, recent form and other relevant football factors to
              help our audience make more informed decisions.
            </p>
            <p>
              We aim to build a reliable football community through transparency,
              consistency and quality information. Performance figures shown on
              this site are derived from settled prediction records — we do not
              publish fabricated statistics or guaranteed outcomes.
            </p>
            <p>
              Whether you follow free daily selections or join VIP for exclusive
              access, the product lives on Match Vertex: browse, audit results,
              subscribe, and unlock on-site.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/predictions" className="btn btn-primary">
              Today’s Predictions
            </Link>
            <Link href="/contact" className="btn btn-ghost">
              Contact Us
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
