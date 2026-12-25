import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  ImageIcon,
} from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

function EventSlideshowPanel({
  title,
  variant,
  statusKey,
  events,
  intervalMs = 5500,
  emptyTitle,
  emptyText,
  emptyCtaLabel,
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setIndex(0);
  }, [events.length]);

  useEffect(() => {
    if (paused || events.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % events.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, events.length, intervalMs]);

  const current = events[index] || events[0] || null;
  const eventKey = current ? current.slug || current.id || current._id : "";
  const poster = current?.poster || "";
  const showImage = Boolean(poster) && !failedImages[poster];
  const filterUrl = `/events?status=${statusKey}`;

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + events.length) % events.length);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % events.length);
  };

  return (
    <div className="events-split__col">
      <div className="events-split__head">
        <div className="events-split__title-wrap">
          <span
            className={`events-split__dot events-split__dot--${variant}`}
            aria-hidden="true"
          />
          <h3 className="events-split__title">{title}</h3>
          <span className="events-split__count">{events.length}</span>
        </div>
        <Link to={filterUrl} className="text-link events-split__view-all">
          View all
          <ArrowRightIcon size={14} />
        </Link>
      </div>

      {current ? (
        <article
          className={`event-poster-card event-slide-card event-poster-card--${
            current.theme || (variant === "live" ? "navy" : "blue")
          }`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label={title}
        >
          {showImage && (
            <img
              src={poster}
              alt={current.title}
              className="event-poster-card__img"
              loading="lazy"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [poster]: true }))
              }
            />
          )}
          {!showImage && (
            <div className="event-poster-card__art" aria-hidden="true">
              <span className="event-poster-card__art-tag">
                {current.shortLabel || "IEEE VSSUT SB"}
              </span>
            </div>
          )}

          <div className="event-poster-card__scrim" aria-hidden="true" />
          <span className="event-poster-card__index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="event-poster-card__top">
            <span
              className={`event-status-pill event-status-pill--${current.status}`}
            >
              {current.status}
            </span>
            <Link
              to={`/events/${eventKey}`}
              className="event-poster-card__arrow"
              aria-label={`View details for ${current.title}`}
            >
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          {events.length > 1 && (
            <>
              <button
                type="button"
                className="event-slide-card__nav event-slide-card__nav--prev"
                onClick={goPrev}
                aria-label={`Previous ${title.toLowerCase()} slide`}
              >
                <ArrowLeftIcon size={16} />
              </button>
              <button
                type="button"
                className="event-slide-card__nav event-slide-card__nav--next"
                onClick={goNext}
                aria-label={`Next ${title.toLowerCase()} slide`}
              >
                <ArrowRightIcon size={16} />
              </button>
            </>
          )}

          <div className="event-poster-card__bottom">
            <span className="event-poster-card__rule" aria-hidden="true" />
            <p className="event-poster-card__date">
              {[current.dateRange || current.displayDate, current.venue]
                .filter(Boolean)
                .join(" · ") || "IEEE VSSUT SB"}
            </p>
            <h4 className="event-poster-card__title event-slide-card__title">
              <Link to={`/events/${eventKey}`}>{current.title}</Link>
            </h4>
            {current.description && (
              <p className="event-slide-card__desc">{current.description}</p>
            )}

            <div className="event-slide-card__footer">
              <Link to={`/events/${eventKey}`} className="event-poster-card__btn">
                <span className="event-poster-card__btn-left">
                  <ImageIcon size={16} />
                  View in Detail
                </span>
                <ChevronRightIcon size={15} />
              </Link>

              {events.length > 1 && (
                <div
                  className="event-slide-card__dots"
                  role="tablist"
                  aria-label={`${title} slides`}
                >
                  {events.map((ev, i) => (
                    <button
                      key={ev._id || ev.slug || ev.id || i}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Go to slide ${i + 1}: ${ev.title}`}
                      className={`event-slide-card__dot ${
                        i === index ? "event-slide-card__dot--active" : ""
                      }`}
                      onClick={() => setIndex(i)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </article>
      ) : (
        <article
          className={`event-poster-card event-slide-card event-slide-card--empty event-poster-card--${
            variant === "live" ? "navy" : "blue"
          }`}
        >
          <div className="event-poster-card__art" aria-hidden="true" />
          <div className="event-poster-card__scrim" aria-hidden="true" />
          <div className="event-slide-card__empty-body">
            <span
              className={`event-status-pill event-status-pill--${variant}`}
            >
              {statusKey}
            </span>
            <h4 className="event-slide-card__empty-title">{emptyTitle}</h4>
            <p className="event-slide-card__empty-desc">{emptyText}</p>
            <Link to={filterUrl} className="btn btn--white">
              {emptyCtaLabel}
              <ArrowRightIcon size={15} />
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}

export default function EventsSection({ events = [] }) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.35 });
  useEditorialReveal(sectionRef);
  const liveEvents = events.filter((e) => e.status === "live");
  const upcomingEvents = events.filter((e) => e.status === "upcoming");

  return (
    <section
      id="events"
      ref={sectionRef}
      className="section section--tint events events--scroll-fan editorial-reveal"
      aria-labelledby="events-heading"
    >
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <span className="eyebrow">EVENTS &amp; ACTIVITIES</span>
            <h2 id="events-heading" className="section-heading">
              Live &amp; upcoming events
            </h2>
            <p className="section-subtitle">
              Browse what is happening right now and what is coming up next at
              IEEE VSSUT Student Branch.
            </p>
          </div>
          <Link to="/events" className="btn btn--secondary">
            Visit Events Page
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        <div className="events-split">
          <EventSlideshowPanel
            title="Live Events"
            variant="live"
            statusKey="live"
            events={liveEvents}
            intervalMs={5500}
            emptyTitle="No live events right now"
            emptyText="Check the Events page for past highlights and upcoming workshops, talks, and competitions."
            emptyCtaLabel="Explore Live Events"
          />

          <EventSlideshowPanel
            title="Upcoming Events"
            variant="upcoming"
            statusKey="upcoming"
            events={upcomingEvents}
            intervalMs={6200}
            emptyTitle="No upcoming events yet"
            emptyText="New technical workshops, seminars, and chapter competitions will appear here as soon as announced."
            emptyCtaLabel="Explore Upcoming Events"
          />
        </div>
      </div>
    </section>
  );
}
