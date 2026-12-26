import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  ImageIcon,
} from "./Icons.jsx";
import { computeEventStatus } from "../utils/eventTiming.js";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

function getEventTimestamp(event) {
  if (event?.eventDate && /^\d{4}-\d{2}-\d{2}/.test(event.eventDate)) {
    const ms = Date.parse(`${event.eventDate.slice(0, 10)}T00:00:00+05:30`);
    if (!Number.isNaN(ms)) return ms;
  }
  const raw = String(event?.displayDate || event?.dateRange || "").trim();
  if (raw) {
    const firstPart = raw.split(/\s*(?:-|–|—|\bto\b)\s*/i)[0] || raw;
    const cleaned = firstPart.replace(/\b(\d{1,2})(st|nd|rd|th)\b/gi, "$1").trim();
    const parsed = Date.parse(cleaned);
    if (!Number.isNaN(parsed)) return parsed;
    const yearMatch = raw.match(/\b(20\d{2})\b/);
    if (yearMatch) return Date.parse(`${yearMatch[1]}-01-01T00:00:00+05:30`);
  }
  return event?.createdAt ? Date.parse(event.createdAt) || 0 : 0;
}

function EventSlideshowPanel({
  title,
  variant,
  statusKey,
  events,
  totalCount,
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
  const currentStatus = current ? computeEventStatus(current) : statusKey;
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
          <span className="events-split__count">
            {typeof totalCount === "number" ? totalCount : events.length}
          </span>
        </div>
        <Link to={filterUrl} className="text-link events-split__view-all">
          View all
          <ArrowRightIcon size={14} />
        </Link>
      </div>

      {current?.isMoreCard ? (
        <article
          className="event-poster-card event-slide-card event-slide-card--empty event-poster-card--blue"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label={title}
        >
          <div className="event-poster-card__art" aria-hidden="true" />
          <div className="event-poster-card__scrim" aria-hidden="true" />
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
          <div className="event-slide-card__empty-body">
            <span className={`event-status-pill event-status-pill--${statusKey}`}>
              +{current.extraCount} more
            </span>
            <h4 className="event-slide-card__empty-title">
              Explore all {current.totalCount} {title.toLowerCase()}
            </h4>
            <p className="event-slide-card__empty-desc">
              Showing the latest 5 here. Visit the Events page to browse the full
              archive with filters and details.
            </p>
            <Link to={filterUrl} className="btn btn--white">
              View All in Events Page
              <ArrowRightIcon size={15} />
            </Link>
          </div>
        </article>
      ) : current ? (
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
              className={`event-status-pill event-status-pill--${currentStatus}`}
            >
              {currentStatus === "live" && (
                <span className="event-live-dot" aria-hidden="true" />
              )}
              {currentStatus === "live" ? "LIVE" : currentStatus}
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

export default function EventsSection({ events = [], festivals = [] }) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.35 });
  useEditorialReveal(sectionRef);
  const upcomingAndLive = events
    .filter((e) => {
      const s = computeEventStatus(e);
      return s === "live" || s === "upcoming";
    })
    .sort((a, b) => {
      const sa = computeEventStatus(a) === "live" ? 0 : 1;
      const sb = computeEventStatus(b) === "live" ? 0 : 1;
      return sa - sb;
    });
  const hasLive = upcomingAndLive.some((e) => computeEventStatus(e) === "live");
  const allPastSorted = events
    .filter((e) => computeEventStatus(e) === "past")
    .sort((a, b) => getEventTimestamp(b) - getEventTimestamp(a));
  const pastSlides =
    allPastSorted.length > 5
      ? [
          ...allPastSorted.slice(0, 5),
          {
            _id: "__more_past__",
            isMoreCard: true,
            totalCount: allPastSorted.length,
            extraCount: allPastSorted.length - 5,
          },
        ]
      : allPastSorted;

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
              Upcoming &amp; past events
            </h2>
            <p className="section-subtitle">
              Browse what is coming up next—with a live indicator when active—and
              highlights from past IEEE VSSUT Student Branch events.
            </p>
          </div>
          <Link to="/events" className="btn btn--secondary">
            Visit Events Page
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        {festivals.length > 0 && (
          <div className="panel-card festival-home-highlight" style={{ marginBottom: "28px" }}>
            <div className="festival-event-row">
              <div className="festival-event-row__info">
                <div className="festival-card__badges">
                  <span className="eyebrow" style={{ margin: 0 }}>FEATURED FESTIVAL</span>
                  <span className="event-status-pill event-status-pill--upcoming">
                    {festivals[0].mode || "Hybrid"}
                  </span>
                </div>
                <h3 className="festival-event-row__title" style={{ fontSize: "1.35rem" }}>
                  {festivals[0].title}
                </h3>
                <p className="field-hint" style={{ margin: 0 }}>
                  {[
                    festivals[0].tagline,
                    festivals[0].dateRange || festivals[0].startDate,
                    festivals[0].venue,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="festival-event-row__actions">
                <Link
                  to="/events?status=festivals"
                  className="btn btn--secondary btn--sm"
                >
                  All Festivals ({festivals.length})
                </Link>
                <Link
                  to={`/festivals/${festivals[0].slug || festivals[0]._id}`}
                  className="btn btn--primary btn--sm"
                >
                  Explore &amp; Register
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="events-split">
          <EventSlideshowPanel
            title="Upcoming Events"
            variant={hasLive ? "live" : "upcoming"}
            statusKey="upcoming"
            events={upcomingAndLive}
            intervalMs={5500}
            emptyTitle="No upcoming events yet"
            emptyText="New technical workshops, seminars, and chapter competitions will appear here as soon as announced."
            emptyCtaLabel="Explore Upcoming Events"
          />

          <EventSlideshowPanel
            title="Past Events"
            variant="past"
            statusKey="past"
            events={pastSlides}
            totalCount={allPastSorted.length}
            intervalMs={6200}
            emptyTitle="No past events yet"
            emptyText="Completed workshops, talks, and competitions will appear here."
            emptyCtaLabel="Explore Past Events"
          />
        </div>
      </div>
    </section>
  );
}
