import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, CalendarIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

function isFestivalExpired(festival) {
  if (!festival?.expiryDate) return false;
  const raw = String(festival.expiryDate).trim();
  const iso = raw.includes("T") ? `${raw}:00+05:30` : `${raw}T23:59:59+05:30`;
  const ms = Date.parse(iso);
  return !Number.isNaN(ms) && Date.now() > ms;
}

export default function FestivalsPage() {
  const [festivals, setFestivals] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/festivals"),
      apiRequest("/api/events"),
    ])
      .then(([festRes, evRes]) => {
        if (!active) return;
        if (festRes.status === "fulfilled" && Array.isArray(festRes.value?.items)) {
          setFestivals(festRes.value.items.filter((f) => f && f.visible !== false));
        }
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
  }, []);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="FESTIVALS & COMPETITIONS"
        title="Branch Festivals"
        description="Explore flagship IEEE VSSUT festivals—online, offline, and hybrid—and register for competitions & events inside each festival."
        cardLabel="UNSTOP-STYLE HUB"
        cardTitle={`${festivals.length} Festival${festivals.length === 1 ? "" : "s"}`}
        cardText="Individual & team registrations with live expiry tracking."
      />

      <section className="section section--transparent">
        <div className="container">
          {loading ? (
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
                const expired = isFestivalExpired(fest);
                const subCount = events.filter(
                  (ev) =>
                    ev.festivalId === fest._id ||
                    (ev.festivalName &&
                      ev.festivalName.toLowerCase() === fest.title.toLowerCase())
                ).length;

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
                            expired
                              ? "event-status-pill--past"
                              : "event-status-pill--live"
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
                        <span className="field-hint" style={{ margin: 0 }}>
                          {subCount} {subCount === 1 ? "event" : "events"}
                        </span>
                        <Link
                          to={`/festivals/${fest.slug || fest._id}`}
                          className="btn btn--primary btn--sm"
                        >
                          Explore &amp; Register
                          <ArrowRightIcon size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <PageTicker label="Festivals & Competitions" />
    </div>
  );
}
