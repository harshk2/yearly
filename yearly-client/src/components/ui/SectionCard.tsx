import type { ReactNode } from "react";

interface SectionCardProps {
  title: string;
  meta?: string;
  children: ReactNode;
}

/** One calm white card per dashboard section — keeps the page to a few cards. */
function SectionCard({ title, meta, children }: SectionCardProps) {
  return (
    <section className="card section-card" aria-label={title}>
      <header className="section-card__head">
        <h2 className="section-card__title">{title}</h2>
        {meta ? <span className="section-card__meta">{meta}</span> : null}
      </header>
      {children}
    </section>
  );
}

export default SectionCard;
