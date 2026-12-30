import type { Metadata } from "next";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import { cachedFaqs } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Match Vertex VIP, payments and predictions.",
};

export default async function FaqPage() {
  const faqs = await cachedFaqs();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="section-pad">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-mv max-w-3xl">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">
            Frequently asked questions
          </h1>
        </Reveal>
        <div className="mt-10">
          <FaqAccordion items={faqs} />
        </div>
      </div>
    </div>
  );
}
