import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, MicIcon, MonitorIcon, TrophyIcon } from "./Icons.jsx";

const ACTIVITY_ITEMS = [
  {
    title: "Technical workshops",
    description:
      "Get hands-on with tools, practical exercises, and small-group projects.",
    Icon: MonitorIcon,
  },
  {
    title: "Talks & seminars",
    description:
      "Hear from faculty, alumni, and industry professionals about their work.",
    Icon: MicIcon,
  },
  {
    title: "Projects & competitions",
    description:
      "Build with peers, put ideas to the test, and share what you learn.",
    Icon: TrophyIcon,
  },
];

export default function EventsSection({ events = [] }) {
  const [imgFailed, setImgFailed] = useState(false);

  // Pick the first live/upcoming event as spotlight, otherwise the most recent event
  const spotlight =
    events.find((e) => e.status === "live") ||
    events.find((e) => e.status === "upcoming") ||
    events[0] ||
    null;

  const spotlightKey = spotlight?.slug || spotlight?.id || spotlight?._id;
  const showImage = Boolean(spotlight?.poster) && !imgFailed;

  return (
    <section
      id="events"
      className="section section--tint events"
      aria-labelledby="events-heading"
    >
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <span className="eyebrow">EVENTS &amp; ACTIVITIES</span>
            <h2 id="events-heading" className="section-heading">
              Learn, build, and connect
            </h2>
            <p className="section-subtitle">
              Explore the ways students can take part in technical and
              professional activities.
            </p>
          </div>
          <Link to="/events" className="btn btn--secondary">
            View All Events
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        <div className="events__grid">
          {spotlight ? (
            <article className="spotlight-card">
              <div className="spotlight-card__media">
                {showImage ? (
                  <img
                    src={spotlight.poster}
                    alt={spotlight.title}
                    className="spotlight-card__img spotlight-card__img--color"
                    loading="lazy"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="media-placeholder">
                    <span className="media-placeholder__tag">
                      {spotlight.shortLabel || spotlight.status || "EVENT SPOTLIGHT"}
                    </span>
                    <p className="media-placeholder__text">{spotlight.title}</p>
                  </div>
                )}
              </div>
              <div className="spotlight-card__body">
                <span className="card-kicker">
                  {spotlight.status ? `${spotlight.status.toUpperCase()} · ` : ""}
                  {spotlight.dateRange || spotlight.displayDate || "FEATURED EVENT"}
                </span>
                <h3 className="spotlight-card__title">{spotlight.title}</h3>
                {spotlight.description && (
                  <p className="spotlight-card__desc">{spotlight.description}</p>
                )}
                {spotlightKey && (
                  <Link
                    to={`/events/${spotlightKey}`}
                    className="text-link spotlight-card__link"
                  >
                    View event details
                    <ArrowRightIcon size={14} />
                  </Link>
                )}
              </div>
            </article>
          ) : (
            <article className="spotlight-card spotlight-card--navy">
              <div className="spotlight-card__navy-body">
                <span className="eyebrow eyebrow--soft">EVENTS DIRECTORY</span>
                <h3 className="spotlight-card__navy-title">
                  Upcoming workshops &amp; branch initiatives
                </h3>
                <p className="spotlight-card__navy-desc">
                  Stay tuned for upcoming technical workshops, guest lectures,
                  hackathons, and society events from IEEE VSSUT Student Branch.
                </p>
                <Link to="/events" className="btn btn--white">
                  Explore Events
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </article>
          )}

          <div className="events__stack">
            {ACTIVITY_ITEMS.map(({ title, description, Icon }) => (
              <article key={title} className="activity-card">
                <div className="icon-badge" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <div className="activity-card__body">
                  <h3 className="activity-card__title">{title}</h3>
                  <p className="activity-card__desc">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
