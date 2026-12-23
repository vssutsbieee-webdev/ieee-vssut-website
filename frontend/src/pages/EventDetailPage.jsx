import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowUpRightIcon } from "../components/Icons.jsx";
import { EVENTS } from "../data/events.js";

export default function EventDetailPage() {
  const { id } = useParams();
  const [imgFailed, setImgFailed] = useState(false);

  const event = EVENTS.find((item) => item.id === id);

  if (!event) {
    return (
      <section className="section section--white">
        <div className="container events-empty">
          <div className="events-empty__card">
            <h2>Event Not Found</h2>
            <p>The event you are looking for is not in the directory.</p>
            <Link to="/events" className="btn btn--primary events-detail__back-btn">
              <ArrowLeftIcon size={15} />
              Back to Events
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const showImage = Boolean(event.poster) && !imgFailed;

  return (
    <div className="event-detail">
      {/* Top archive strip */}
      <div className="event-detail__strip" aria-hidden="true">
        <div className="container event-detail__strip-inner">
          <span>{event.status === "past" ? "ARCHIVE ENTRY" : "EVENT BRIEFING"}</span>
          <span>◆</span>
          <span>IEEE VSSUT STUDENT BRANCH</span>
          <span>◆</span>
          <span>{event.displayDate}</span>
        </div>
      </div>

      {/* Hero split */}
      <section className="event-detail__hero">
        <div className="container">
          <Link to="/events" className="event-detail__back">
            <ArrowLeftIcon size={14} />
            DIRECTORY
          </Link>

          <div className="event-detail__hero-grid">
            <div className="event-detail__hero-copy">
              <h1 className="event-detail__title">{event.title}</h1>
              <div className="event-detail__date-boxes">
                <div className="event-detail__meta-box event-detail__meta-box--solid">
                  <span>EVENT DATE</span>
                  <strong>{event.displayDate}</strong>
                </div>
                <div className="event-detail__meta-box event-detail__meta-box--outline">
                  <span>SCHEDULE</span>
                  <strong>{event.time}</strong>
                </div>
              </div>
            </div>

            <div className="event-detail__poster-wrap">
              {showImage ? (
                <img
                  src={event.poster}
                  alt={event.title}
                  className="event-detail__poster"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className={`event-detail__poster-placeholder event-poster-card--${event.theme || "navy"}`}>
                  <span>{event.shortLabel || "IEEE VSSUT SB"}</span>
                  <strong>{event.title}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Body split */}
      <section className="event-detail__body">
        <div className="container event-detail__body-grid">
          <aside className="event-detail__sidebar">
            <div className="event-detail__side-item">
              <span className="card-kicker">EVENT STATUS</span>
              <strong className="event-detail__status-val">{event.status}</strong>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">VENUE</span>
              <strong>{event.venue}</strong>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">ORGANISED BY</span>
              <div className="event-detail__badges">
                {event.managedBy.map((group) => (
                  <span key={group} className="event-detail__badge">
                    {group}
                  </span>
                ))}
              </div>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">CONTACT</span>
              <strong>{event.contact}</strong>
            </div>
          </aside>

          <div className="event-detail__briefing">
            <span className="eyebrow">EVENT OVERVIEW</span>
            <p className="event-detail__desc">{event.description}</p>

            <div className="event-detail__reg-box">
              {event.status === "past" ? (
                <>
                  <span className="card-kicker">REGISTRATION STATUS</span>
                  <strong>Event Completed · Archive Entry</strong>
                  <p>
                    This event has concluded. Check the Events directory for
                    upcoming workshops, seminars, and competitions.
                  </p>
                </>
              ) : event.registrationUrl ? (
                <>
                  <span className="card-kicker">REGISTRATION OPEN</span>
                  <strong>Reserve your spot</strong>
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary"
                  >
                    Register Now
                    <ArrowUpRightIcon size={15} />
                  </a>
                </>
              ) : (
                <>
                  <span className="card-kicker">REGISTRATION</span>
                  <strong>Registration link coming soon</strong>
                  <p>Follow IEEE VSSUT Student Branch updates for registration details.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
