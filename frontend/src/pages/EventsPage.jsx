import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, CalendarIcon, ChevronRightIcon, ImageIcon, PinIcon } from "../components/Icons.jsx";
import { getEventFeedbackUrl } from "../data/eventFeedback.js";
import { EVENT_STATUS_FILTERS } from "../data/events.js";
import { apiRequest } from "../services/api.js";
import {
  computeEventStatus,
  formatIstDeadline,
  isRegistrationClosed,
} from "../utils/eventTiming.js";

function extractEventYear(event) {
  if (event?.eventDate && /^\d{4}/.test(event.eventDate)) {
    return event.eventDate.slice(0, 4);
  }
  const text = `${event?.displayDate || ""} ${event?.dateRange || ""}`;
  const match = text.match(/\b(20\d{2})\b/);
  return match ? match[1] : "";
}

function getEventSortTimestamp(event) {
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
  if (event?.createdAt) {
    const createdMs = Date.parse(event.createdAt);
    if (!Number.isNaN(createdMs)) return createdMs;
  }
  return 0;
}

function EventPosterCard({ event, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(event.poster) && !imgFailed;
  const displayIndex = String(index + 1).padStart(2, "0");
  const eventKey = event.slug || event.id || event._id;
  const effectiveStatus = computeEventStatus(event);
  const regClosed = isRegistrationClosed(event);
  const deadlineLabel = formatIstDeadline(event.registrationDeadline);
  const feedbackUrl = effectiveStatus === "past" ? getEventFeedbackUrl(event) : "";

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
        <p className="event-poster-card__date">{event.dateRange || event.displayDate}</p>
        <h2 className="event-poster-card__title">{event.title}</h2>
        {effectiveStatus !== "past" && deadlineLabel && !regClosed && (
          <p className="event-poster-card__deadline">Closes: {deadlineLabel}</p>
        )}
        <div className="event-poster-card__actions">
          {effectiveStatus !== "past" && event.registrationEnabled !== false && !regClosed && (
            <Link
              to={`/events/${eventKey}/register`}
              className="event-poster-card__btn event-poster-card__btn--primary"
            >
              <span>Register</span>
              <ChevronRightIcon size={15} />
            </Link>
          )}
          {effectiveStatus !== "past" && regClosed && (
            <span className="event-poster-card__btn event-poster-card__btn--closed">
              Registration Closed
            </span>
          )}
          {feedbackUrl && (
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noreferrer"
              className="event-poster-card__btn event-poster-card__btn--primary"
            >
              <span>Give feedback</span>
              <ArrowUpRightIcon size={14} />
            </a>
          )}
          <Link to={`/events/${eventKey}`} className="event-poster-card__btn">
            <span className="event-poster-card__btn-left">
              <ImageIcon size={15} />
              <span>View in Detail</span>
            </span>
            <ChevronRightIcon size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function EventTimelineView({ events }) {
  return (
    <div className="timeline-tunnel" aria-label="Event timeline">
      {events.map((ev, idx) => {
        const key = ev.slug || ev.id || ev._id;
        const status = computeEventStatus(ev);
        const feedbackUrl = status === "past" ? getEventFeedbackUrl(ev) : "";
        return (
          <div
            key={key}
            className={`timeline-node ${idx % 2 === 0 ? "is-left" : "is-right"}`}
          >
            <div className="timeline-node__dot" aria-hidden="true" />
            <article className="timeline-node__card">
              {ev.poster && (
                <Link to={`/events/${key}`} className="timeline-node__media">
                  <img
                    src={ev.poster}
                    alt={ev.title}
                    className="timeline-node__img"
                    loading="lazy"
                  />
                </Link>
              )}
              <div className="timeline-node__body">
                <div className="timeline-node__meta">
                  <span className={`event-status-pill event-status-pill--${status}`}>
                    {status}
                  </span>
                  <span className="timeline-node__date">
                    {ev.displayDate || ev.dateRange || "TBA"}
                  </span>
                </div>
                <h2 className="timeline-node__title">
                  <Link to={`/events/${key}`}>{ev.title}</Link>
                </h2>
                {ev.venue && <p className="timeline-node__venue">{ev.venue}</p>}
                {ev.description && (
                  <p className="timeline-node__desc">{ev.description}</p>
                )}
                <div className="timeline-node__actions">
                  <Link to={`/events/${key}`} className="text-link">
                    View Details
                    <ArrowRightIcon size={14} />
                  </Link>
                  {feedbackUrl && (
                    <a
                      href={feedbackUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
                    >
                      Give feedback
                      <ArrowUpRightIcon size={14} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}

export default function EventsPage() {
  const currentYear = String(new Date().getFullYear());
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get("status") || "all";
  const societyParam = searchParams.get("society") || "all";
  const yearParam = searchParams.get("year") ?? currentYear;

  const activeFilter =
    statusParam === "festivals"
      ? "festivals"
      : EVENT_STATUS_FILTERS.some((f) => f.id === statusParam)
      ? statusParam
      : "all";

  const [events, setEvents] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [selectedFestivalId, setSelectedFestivalId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/events"),
      apiRequest("/api/festivals"),
    ])
      .then(([evRes, festRes]) => {
        if (!active) return;
        if (evRes.status === "fulfilled" && Array.isArray(evRes.value?.items)) {
          setEvents(evRes.value.items);
        } else {
          setEvents([]);
        }
        if (festRes.status === "fulfilled" && Array.isArray(festRes.value?.items)) {
          setFestivals(festRes.value.items.filter((f) => f && f.visible !== false));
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

  const societyOptions = useMemo(() => {
    const set = new Set();
    events.forEach((ev) => {
      (ev.managedBy || []).forEach((s) => {
        if (s) set.add(s);
      });
    });
    return Array.from(set).sort();
  }, [events]);

  const yearOptions = useMemo(() => {
    const set = new Set([currentYear]);
    events.forEach((ev) => {
      const y = extractEventYear(ev);
      if (y) set.add(y);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [events, currentYear]);

  const filteredEvents = useMemo(() => {
    const list = events.filter((ev) => {
      if (activeFilter !== "all" && computeEventStatus(ev) !== activeFilter) {
        return false;
      }
      if (
        societyParam !== "all" &&
        !(ev.managedBy || []).includes(societyParam)
      ) {
        return false;
      }
      if (yearParam !== "all" && extractEventYear(ev) !== yearParam) {
        return false;
      }
      return true;
    });

    return [...list].sort(
      (a, b) => getEventSortTimestamp(b) - getEventSortTimestamp(a)
    );
  }, [events, activeFilter, societyParam, yearParam]);

  const eventsByYear = useMemo(() => {
    const groups = new Map();
    filteredEvents.forEach((ev) => {
      const year = extractEventYear(ev) || "Other";
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(ev);
    });
    return Array.from(groups.entries())
      .sort(([a], [b]) => {
        if (a === "Other") return 1;
        if (b === "Other") return -1;
        return b.localeCompare(a);
      })
      .map(([year, items]) => ({ year, items }));
  }, [filteredEvents]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (k === "year") {
        if (!v || v === currentYear) next.delete(k);
        else next.set(k, v);
      } else if (!v || v === "all" || (k === "view" && v === "grid")) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilters =
    activeFilter !== "all" || societyParam !== "all" || yearParam !== currentYear;

  const filterLabel =
    activeFilter === "festivals"
      ? "Festivals &"
      : activeFilter === "all"
      ? "All"
      : EVENT_STATUS_FILTERS.find((f) => f.id === activeFilter)?.label || "All";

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
        <div className="container events-filter-bar__wrap">
          <div
            className="events-filter-bar__inner"
            role="tablist"
            aria-label="Filter events by status"
          >
            {EVENT_STATUS_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.id}
                onClick={() => updateParams({ status: filter.id })}
                className={`events-filter-pill ${
                  activeFilter === filter.id ? "events-filter-pill--active" : ""
                }`}
              >
                {filter.label}
              </button>
            ))}
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "festivals"}
              onClick={() => updateParams({ status: "festivals" })}
              className={`events-filter-pill ${
                activeFilter === "festivals" ? "events-filter-pill--active" : ""
              }`}
            >
              Festivals{festivals.length > 0 ? ` (${festivals.length})` : ""}
            </button>
          </div>

          <div className="events-filter-controls">
            <select
              aria-label="Filter by society"
              value={societyParam}
              onChange={(e) => updateParams({ society: e.target.value })}
              className="admin-select"
            >
              <option value="all">All Societies</option>
              {societyOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by year"
              value={yearParam}
              onChange={(e) => updateParams({ year: e.target.value })}
              className="admin-select"
            >
              <option value="all">All Years</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className="events-grid-section">
        <div className="container">
          {activeFilter === "festivals" ? (
            loading ? (
              <div className="panel-card">
                <p className="section-subtitle">Loading festivals…</p>
              </div>
            ) : festivals.length === 0 ? (
              <div className="panel-card">
                <h2 className="panel-card__title">No festivals published yet</h2>
                <p className="section-subtitle">
                  Create a festival in the Editor Panel (under Festivals) and link
                  events to it.
                </p>
              </div>
            ) : (
              <div className="festival-grid">
                {festivals.map((fest) => {
                  const rawExp = String(fest.expiryDate || "").trim();
                  const expIso = rawExp
                    ? rawExp.includes("T")
                      ? `${rawExp}:00+05:30`
                      : `${rawExp}T23:59:59+05:30`
                    : "";
                  const expired =
                    (expIso && !Number.isNaN(Date.parse(expIso)) && Date.now() > Date.parse(expIso)) ||
                    !fest.registrationEnabled;
                  const subEvents = events.filter(
                    (ev) =>
                      ev.festivalId === fest._id ||
                      (ev.festivalName &&
                        ev.festivalName.trim().toLowerCase() ===
                          String(fest.title || "").trim().toLowerCase())
                  );
                  const isExpanded = selectedFestivalId === (fest._id || fest.slug);

                  return (
                    <article key={fest._id || fest.slug} className="festival-card">
                      {fest.posterUrl && (
                        <div className="festival-card__media">
                          <img src={fest.posterUrl} alt={fest.title} loading="lazy" />
                        </div>
                      )}
                      <div className="festival-card__body">
                        <div className="festival-card__badges">
                          <span className="event-status-pill event-status-pill--upcoming">
                            {fest.mode || "Hybrid"}
                          </span>
                          <span
                            className={`event-status-pill ${
                              expired ? "event-status-pill--past" : "event-status-pill--live"
                            }`}
                          >
                            {expired ? "Expired" : "Open"}
                          </span>
                        </div>

                        <h2 className="festival-card__title">{fest.title}</h2>
                        {fest.tagline && (
                          <p className="festival-card__tagline">{fest.tagline}</p>
                        )}
                        <div className="festival-card__meta">
                          <span>
                            <CalendarIcon size={13} />{" "}
                            {fest.dateRange || fest.startDate || "TBA"}
                          </span>
                          <span>
                            <PinIcon size={13} /> {fest.venue || "VSSUT Campus, Burla"}
                          </span>
                        </div>
                        {fest.expiryDate && (
                          <p className="field-hint" style={{ margin: 0 }}>
                            {expired ? "Expired on " : "Registration closes: "}
                            <strong>{fest.expiryDate.replace("T", " ")}</strong>
                          </p>
                        )}

                        <div className="festival-card__footer">
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() =>
                              setSelectedFestivalId(
                                isExpanded ? null : fest._id || fest.slug
                              )
                            }
                          >
                            {isExpanded
                              ? "Hide Events"
                              : `View ${subEvents.length} ${subEvents.length === 1 ? "Event" : "Events"}`}
                          </button>
                          <Link
                            to={`/festivals/${fest.slug || fest._id}`}
                            className="btn btn--primary btn--sm"
                          >
                            Open Hub
                            <ArrowRightIcon size={14} />
                          </Link>
                        </div>

                        {isExpanded && (
                          <div className="festival-events-list" style={{ marginTop: "12px" }}>
                            {subEvents.length === 0 ? (
                              <p className="field-hint" style={{ margin: 0 }}>
                                No events linked to this festival yet.
                              </p>
                            ) : (
                              subEvents.map((ev) => {
                                const evKey = ev.slug || ev.id || ev._id;
                                return (
                                  <div
                                    key={ev._id || evKey}
                                    className="editor-subcard"
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: "10px",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <div>
                                      <strong>{ev.title}</strong>
                                      <div className="field-hint">
                                        {ev.mode || "Offline"} · {ev.displayDate || ev.dateRange || "TBA"}
                                      </div>
                                    </div>
                                    {expired || isRegistrationClosed(ev) ? (
                                      <span className="field-hint">Closed</span>
                                    ) : (
                                      <Link
                                        to={`/events/${evKey}/register`}
                                        className="btn btn--primary btn--sm"
                                      >
                                        Register →
                                      </Link>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : (
            <>
          {!loading && (
            <div className="events-results-bar">
              <span>
                Showing <strong>{filteredEvents.length}</strong>{" "}
                {filteredEvents.length === 1 ? "event" : "events"}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() =>
                    updateParams({ status: "all", society: "all", year: "all" })
                  }
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="events-empty">
              <div className="events-empty__card">
                <p className="loading-text">Loading events…</p>
              </div>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="events-year-groups">
              {eventsByYear.map((group) => (
                <section
                  key={group.year}
                  className="events-year-group"
                  aria-label={`Events in ${group.year}`}
                >
                  <div className="events-year-heading">
                    <span className="events-year-heading__badge">
                      {group.year}
                    </span>
                    <span className="events-year-heading__line" aria-hidden="true" />
                    <span className="events-year-heading__count">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "event" : "events"}
                    </span>
                  </div>
                  <EventTimelineView events={group.items} />
                </section>
              ))}
            </div>
          ) : (
            <div className="events-empty">
              <div className="events-empty__card">
                <h2>No Events Found</h2>
                <p>No events match your current filters.</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() =>
                      updateParams({ status: "all", society: "all", year: "all" })
                    }
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}
            </>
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
