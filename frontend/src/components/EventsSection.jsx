import { useState } from "react";
import { MicIcon, MonitorIcon, TrophyIcon } from "./Icons.jsx";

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

export default function EventsSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="events"
      className="section section--tint events"
      aria-labelledby="events-heading"
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">EVENTS &amp; ACTIVITIES</span>
          <h2 id="events-heading" className="section-heading">
            Learn, build, and connect
          </h2>
          <p className="section-subtitle">
            Explore the ways students can take part in technical and
            professional activities.
          </p>
        </div>

        <div className="events__grid">
          <article className="spotlight-card">
            <div className="spotlight-card__media">
              {!imgFailed ? (
                <img
                  src="/images/event-spotlight.jpg"
                  alt="VSSUT campus gate featured for YESIST12 2026 spotlight"
                  className="spotlight-card__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="media-placeholder media-placeholder--mono">
                  <span className="media-placeholder__tag">CAMPUS SPOTLIGHT</span>
                  <p className="media-placeholder__text">
                    VSSUT Gate · YESIST12 2026
                  </p>
                  <span className="media-placeholder__hint">
                    Add <code>public/images/event-spotlight.jpg</code>
                  </span>
                </div>
              )}
            </div>
            <div className="spotlight-card__body">
              <span className="card-kicker">CAMPUS SPOTLIGHT</span>
              <h3 className="spotlight-card__title">
                VSSUT IEEE Society at Jakarta for YESIST12 2026
              </h3>
              <p className="spotlight-card__desc">
                VSSUT students demonstrated their work at the 2026 event in
                Indonesia
              </p>
            </div>
          </article>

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
