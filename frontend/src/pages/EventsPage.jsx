import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRightIcon,
  ChevronRightIcon,
  ImageIcon,
} from "../components/Icons.jsx";
import { EVENT_STATUS_FILTERS } from "../data/events.js";
import { apiRequest } from "../services/api.js";
import {
  computeEventStatus,
  formatIstDeadline,
  isRegistrationClosed,
} from "../utils/eventTiming.js";

function EventPosterCard({ event, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(event.poster) && !imgFailed;
  const displayIndex = String(index + 1).padStart(2, "0");
  const eventKey = event.slug || event.id || event._id;
  const effectiveStatus = computeEventStatus(event);
  const regClosed = isRegistrationClosed(event);
  const deadlineLabel = formatIstDeadline(event.registrationDeadline);

  return (
    <article
      className={`event-poster-card event-poster-card--${event.theme || "navy"}`}
    >
      {showImage && (
        <img
          src={event.poster}
          alt={event.title}
          className="event-poster-card__img"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      )}
      {!showImage && (
        <div className="event-poster-card__art" aria-hidden="true">
          <span className="event-poster-card__art-tag">
            {event.shortLabel || "IEEE VSSUT SB"}
          </span>
        </div>
      )}

      <div className="event-poster-card__scrim" aria-hidden="true" />
      <span className="event-poster-card__index" aria-hidden="true">
        {displayIndex}
      </span>

      <div className="event-poster-card__top">
        <span className={`event-status-pill event-status-pill--${effectiveStatus}`}>
          {effectiveStatus}
        </span>
        <Link
          to={`/events/${eventKey}`}
          className="event-poster-card__arrow"
          aria-label={`View details for ${event.title}`}
        >
          <ArrowRightIcon size={16} />
        </Link>
      </div>

      <div className="event-poster-card__bottom">
        <span className="event-poster-card__rule" aria-hidden="true" />
        <p className="event-poster-card__date">{event.dateRange}</p>
        <h2 className="event-poster-card__title">{event.title}</h2>
        {!regClosed && deadlineLabel && (
          <p className="event-poster-card__deadline">Closes: {deadlineLabel}</p>
        )}
        <div className="event-poster-card__actions">
          {!regClosed ? (
            <Link
              to={`/events/${eventKey}/register`}
              className="event-poster-card__btn event-poster-card__btn--primary"
            >
              <span>Register Now</span>
              <ArrowRightIcon size={15} />
            </Link>
          ) : effectiveStatus !== "past" ? (
            <span className="event-poster-card__btn event-poster-card__btn--closed">
              Registration Closed
            </span>
          ) : null}
          <Link to={`/events/${eventKey}`} className="event-poster-card__btn">
            <span className="event-poster-card__btn-left">
              <ImageIcon size={16} />
              View Details
            </span>
            <ChevronRightIcon size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

const VALID_FILTER_IDS = new Set(EVENT_STATUS_FILTERS.map((f) => f.id));

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const rawStatus = (searchParams.get("status") || "all").toLowerCase();
  const activeFilter = VALID_FILTER_IDS.has(rawStatus) ? rawStatus : "all";

  const handleFilterChange = (filterId) => {
    if (filterId === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ status: filterId });
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/api/events")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setEvents(res.items);
        }
      })
      .catch(() => {
        if (active) setEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredEvents =
    activeFilter === "all"
      ? events
      : events.filter((event) => computeEventStatus(event) === activeFilter);

  const filterLabel =
    EVENT_STATUS_FILTERS.find((f) => f.id === activeFilter)?.label || "All";

  return (
    <div className="events-page">
      <section className="events-hero">
        <div
          className="events-hero__orb events-hero__orb--left"
          aria-hidden="true"
        />
        <div
          className="events-hero__orb events-hero__orb--right"
          aria-hidden="true"
        />
        <div className="container events-hero__inner">
          <span className="events-hero__pill">EVENTS &amp; INITIATIVES</span>
          <h1 className="events-hero__title">
            {filterLabel} <span>Events</span>
          </h1>
          <p className="events-hero__subtitle">
            Technical workshops, hackathons, seminars, and competitions crafted
            to elevate your engineering journey
          </p>
        </div>
      </section>

      <div className="events-filter-bar">
        <div
          className="container events-filter-bar__inner"
          role="tablist"
          aria-label="Filter events by status"
        >
          {EVENT_STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter.id}
              onClick={() => handleFilterChange(filter.id)}
              className={`events-filter-pill ${
                activeFilter === filter.id ? "events-filter-pill--active" : ""
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <section className="events-grid-section">
        <div className="container">
          {loading ? (
            <div className="events-empty">
              <div className="events-empty__card">
                <p className="loading-text">Loading events…</p>
              </div>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="events-poster-grid">
              {filteredEvents.map((event, index) => (
                <EventPosterCard
                  key={event._id || event.slug || event.id}
                  event={event}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="events-empty">
              <div className="events-empty__card">
                <h2>No Events Found</h2>
                <p>No {filterLabel.toLowerCase()} events at the moment.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="events-ticker" aria-hidden="true">
        <div className="events-ticker__track">
          <span>IEEE VSSUT Student Branch ·</span>
          <span>Events &amp; Initiatives ·</span>
          <span>IEEE VSSUT Student Branch ·</span>
          <span>Burla, Odisha ·</span>
          <span>IEEE VSSUT Student Branch ·</span>
          <span>Events &amp; Initiatives ·</span>
          <span>IEEE VSSUT Student Branch ·</span>
          <span>Burla, Odisha ·</span>
        </div>
      </div>
    </div>
  );
}
