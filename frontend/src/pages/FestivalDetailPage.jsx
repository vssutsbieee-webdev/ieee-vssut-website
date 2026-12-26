import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  PinIcon,
} from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";
import {
  computeEventStatus,
  isRegistrationClosed,
} from "../utils/eventTiming.js";

function isFestivalExpired(festival) {
  if (!festival?.expiryDate) return false;
  const raw = String(festival.expiryDate).trim();
  const iso = raw.includes("T") ? `${raw}:00+05:30` : `${raw}T23:59:59+05:30`;
  const ms = Date.parse(iso);
  return !Number.isNaN(ms) && Date.now() > ms;
}

export default function FestivalDetailPage() {
  const { id } = useParams();
  const [festival, setFestival] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest(`/api/festivals/${encodeURIComponent(id)}`),
      apiRequest("/api/events"),
    ])
      .then(([festRes, evRes]) => {
        if (!active) return;
        const fest =
          festRes.status === "fulfilled"
            ? festRes.value?.item || festRes.value?.data || null
            : null;
        setFestival(fest);
        if (evRes.status === "fulfilled" && Array.isArray(evRes.value?.items)) {
          setEvents(evRes.value.items);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const linkedEvents = useMemo(() => {
    if (!festival) return [];
    const titleLower = String(festival.title || "").trim().toLowerCase();
    return events.filter(
      (ev) =>
        ev.festivalId === festival._id ||
        (ev.festivalName && ev.festivalName.trim().toLowerCase() === titleLower)
    );
  }, [festival, events]);

  if (loading) {
    return (
      <div className="events-page">
        <section className="section section--transparent">
          <div className="container">
            <div className="panel-card">
              <p className="section-subtitle">Loading festival…</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!festival) {
    return (
      <div className="events-page">
        <section className="section section--transparent">
          <div className="container">
            <div className="panel-card">
              <h1 className="panel-card__title">Festival not found</h1>
              <Link to="/festivals" className="btn btn--secondary">
                <ArrowLeftIcon size={14} /> Back to Festivals
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const expired = isFestivalExpired(festival) || !festival.registrationEnabled;

  return (
    <div className="events-page">
      <PageBanner
        eyebrow={`FESTIVAL · ${(festival.mode || "Hybrid").toUpperCase()}`}
        title={festival.title}
        description={festival.tagline || festival.description}
        cardLabel={expired ? "FESTIVAL CLOSED" : "UNSTOP-STYLE HUB"}
        cardTitle={expired ? "Expired" : "Registration Open"}
        cardText={
          festival.expiryDate
            ? `${expired ? "Expired" : "Closes"}: ${festival.expiryDate.replace("T", " ")} IST`
            : festival.dateRange || festival.venue
        }
      />

      <section className="section section--transparent">
        <div className="container" style={{ display: "grid", gap: "24px" }}>
          <Link to="/festivals" className="event-detail__back">
            <ArrowLeftIcon size={14} />
            All Festivals
          </Link>

          <div className="panel-card festival-hub-summary">
            {festival.posterUrl && (
              <div className="festival-hub-summary__media">
                <img src={festival.posterUrl} alt={festival.title} />
              </div>
            )}
            <div className="festival-hub-summary__copy">
              <div className="festival-card__badges">
                <span className="event-status-pill event-status-pill--upcoming">
                  Mode: {festival.mode || "Hybrid"}
                </span>
                <span
                  className={`event-status-pill ${
                    expired ? "event-status-pill--past" : "event-status-pill--live"
                  }`}
                >
                  {expired ? "Registration Expired" : "Active Festival"}
                </span>
              </div>
              <div className="festival-card__meta">
                <span>
                  <CalendarIcon size={14} />{" "}
                  {festival.dateRange ||
                    [festival.startDate, festival.endDate]
                      .filter(Boolean)
                      .join(" – ") ||
                    "TBA"}
                </span>
                <span>
                  <PinIcon size={14} /> {festival.venue || "VSSUT Campus, Burla"}
                </span>
              </div>
              {festival.description && (
                <p className="section-subtitle" style={{ margin: 0 }}>
                  {festival.description}
                </p>
              )}
            </div>
          </div>

          <div className="section-head">
            <span className="eyebrow">COMPETITIONS &amp; SESSIONS</span>
            <h2 className="section-heading">
              Events in {festival.title} ({linkedEvents.length})
            </h2>
          </div>

          {linkedEvents.length === 0 ? (
            <div className="panel-card">
              <p className="section-subtitle">
                No events have been linked to this festival yet. In the Editor
                Panel, edit any event and select &ldquo;{festival.title}&rdquo;
                under Festival.
              </p>
            </div>
          ) : (
            <div className="festival-events-list">
              {linkedEvents.map((ev) => {
                const evKey = ev.slug || ev.id || ev._id;
                const evStatus = computeEventStatus(ev);
                const evClosed = expired || isRegistrationClosed(ev);
                return (
                  <article key={ev._id || evKey} className="panel-card festival-event-row">
                    <div className="festival-event-row__info">
                      <div className="festival-card__badges">
                        <span className={`event-status-pill event-status-pill--${evStatus}`}>
                          {evStatus === "live" ? "LIVE" : evStatus}
                        </span>
                        <span className="event-status-pill event-status-pill--upcoming">
                          {ev.mode || "Offline"}
                        </span>
                      </div>
                      <h3 className="festival-event-row__title">{ev.title}</h3>
                      <p className="field-hint" style={{ margin: 0 }}>
                        {[ev.displayDate || ev.dateRange, ev.venue]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="festival-event-row__actions">
                      <Link
                        to={`/events/${evKey}`}
                        className="btn btn--secondary btn--sm"
                      >
                        Details
                      </Link>
                      {evClosed ? (
                        <span className="btn btn--secondary btn--sm" aria-disabled="true">
                          Closed
                        </span>
                      ) : (
                        <Link
                          to={`/events/${evKey}/register`}
                          className="btn btn--primary btn--sm"
                        >
                          Register (Individual / Team)
                          <ArrowRightIcon size={14} />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <PageTicker label={festival.title} />
    </div>
  );
}
