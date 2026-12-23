export default function PageBanner({
  eyebrow,
  title,
  accent,
  description,
  cardLabel,
  cardTitle,
  cardText,
}) {
  const renderTitle = () => {
    if (accent) {
      return (
        <>
          {title} <span>{accent}</span>
        </>
      );
    }

    if (typeof title !== "string") return title;

    const trimmed = title.trim();
    const parts = trimmed.split(/\s+/);
    if (parts.length <= 1) {
      return <span>{trimmed}</span>;
    }

    const lastWord = parts.pop();
    return (
      <>
        {parts.join(" ")} <span>{lastWord}</span>
      </>
    );
  };

  return (
    <section className="events-hero page-banner">
      <div
        className="events-hero__orb events-hero__orb--left"
        aria-hidden="true"
      />
      <div
        className="events-hero__orb events-hero__orb--right"
        aria-hidden="true"
      />
      <div className="container events-hero__inner page-banner__inner">
        {eyebrow && <span className="events-hero__pill">{eyebrow}</span>}
        <h1 className="events-hero__title page-banner__title">
          {renderTitle()}
        </h1>
        {description && (
          <p className="events-hero__subtitle page-banner__desc">
            {description}
          </p>
        )}

        {(cardTitle || cardText) && (
          <aside
            className="page-banner__card"
            aria-label={cardLabel || "Overview"}
          >
            {cardLabel && (
              <span className="page-banner__card-kicker">{cardLabel}</span>
            )}
            <div className="page-banner__card-body">
              {cardTitle && (
                <strong className="page-banner__card-title">{cardTitle}</strong>
              )}
              {cardText && (
                <p className="page-banner__card-text">{cardText}</p>
              )}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
