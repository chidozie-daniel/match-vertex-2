import { Reveal } from "@/components/ui/Reveal";

export function LegalDoc({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="section-pad">
      <article className="container-mv max-w-3xl">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">{title}</h1>
          <p className="mt-3 text-sm text-muted">Last updated: {updated}</p>
          <div className="prose-mv mt-8 space-y-4 text-base leading-relaxed text-muted">
            {children}
          </div>
        </Reveal>
      </article>
    </div>
  );
}
