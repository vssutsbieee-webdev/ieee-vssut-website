export default function PageBanner({
  eyebrow,
  title,
  description,
  cardLabel,
  cardTitle,
  cardText,
}) {
  return (
    <section className="page-banner">
      <div className="container page-banner__inner">
        <div className="page-banner__copy">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="page-banner__title">{title}</h1>
          <p className="page-banner__desc">{description}</p>
        </div>

        {(cardTitle || cardText) && (
          <aside className="page-banner__card" aria-label={cardLabel || "Overview"}>
            {cardLabel && <span className="card-kicker">{cardLabel}</span>}
            {cardTitle && <strong className="page-banner__card-title">{cardTitle}</strong>}
            {cardText && <p className="page-banner__card-text">{cardText}</p>}
          </aside>
        )}
      </div>
    </section>
  );
}
