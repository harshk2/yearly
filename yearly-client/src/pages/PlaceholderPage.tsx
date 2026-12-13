import type { Section } from "../components/layout/navigation";

interface PlaceholderPageProps {
  section: Section;
}

function PlaceholderPage({ section }: PlaceholderPageProps) {
  return (
    <section className="page" aria-labelledby="page-title">
      <div className="page__head">
        <p className="page__eyebrow">Yearly</p>
        <h1 id="page-title" className="page__title">
          {section.label}
        </h1>
        <p className="page__tagline">{section.tagline}</p>
      </div>

      <div className="card card--empty">
        <span className="card__icon" aria-hidden="true">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14Z" />
            <path d="M5 19c2.5-5.5 6.5-9.5 11-12" />
          </svg>
        </span>
        <h2 className="card__title">{section.panelTitle}</h2>
        <p className="card__text">{section.panelText}</p>
      </div>
    </section>
  );
}

export default PlaceholderPage;
