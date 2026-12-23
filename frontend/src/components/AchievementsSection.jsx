import { ArrowUpRightIcon, TrophyIcon } from "./Icons.jsx";

export default function AchievementsSection({ items = [] }) {
  return (
    <section
      id="achievements"
      className="section section--tint"
      aria-labelledby="achievements-heading"
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">ACHIEVEMENTS</span>
          <h2 id="achievements-heading" className="section-heading">
            Awards &amp; milestones
          </h2>
          <p className="section-subtitle">
            Recognitions, international showcases, and major milestones earned
            by IEEE VSSUT Student Branch.
          </p>
        </div>

        {items.length > 0 ? (
          <div className="achievements-grid">
            {items.map((item) => (
              <article
                key={item._id || item.title}
                className="achievement-card"
              >
                <div className="achievement-card__top">
                  <div className="icon-badge" aria-hidden="true">
                    <TrophyIcon size={20} />
                  </div>
                  {item.year && (
                    <span className="achievement-card__year">{item.year}</span>
                  )}
                </div>
                <span className="card-kicker">
                  {item.awardType || "Recognition"}
                </span>
                <h3 className="achievement-card__title">{item.title}</h3>
                {item.description && (
                  <p className="achievement-card__desc">{item.description}</p>
                )}
                {item.recipient && (
                  <p className="achievement-card__recipient">
                    {item.recipient}
                  </p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link achievement-card__link"
                  >
                    Learn more
                    <ArrowUpRightIcon size={14} />
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="panel-card">
            <p className="section-subtitle">
              Branch achievements will appear here once added from the Editor
              Panel.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
