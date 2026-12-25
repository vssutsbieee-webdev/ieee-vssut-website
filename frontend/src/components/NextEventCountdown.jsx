import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons.jsx";
import { computeEventStatus } from "../utils/eventTiming.js";
import { useEditorialReveal } from "../utils/scrollMotion.js";

function parseIstStart(event) {
  if (!event?.eventDate) return null;
  const time = /^\d{2}:\d{2}$/.test(event.startTime || "")
    ? event.startTime
    : "09:00";
  const ms = Date.parse(`${event.eventDate}T${time}:00+05:30`);
  return Number.isNaN(ms) ? null : ms;
}

function formatParts(diffMs) {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs };
}

export default function NextEventCountdown({ events = [] }) {
  const sectionRef = useRef(null);
  useEditorialReveal(sectionRef);
  const [now, setNow] = useState(() => Date.now());

  const nextEvent = useMemo(() => {
    const candidates = (events || [])
      .filter((ev) => computeEventStatus(ev) === "upcoming")
      .map((ev) => ({ ev, startMs: parseIstStart(ev) }))
      .filter((item) => item.startMs && item.startMs > Date.now())
      .sort((a, b) => a.startMs - b.startMs);
    return candidates[0] || null;
  }, [events]);

  useEffect(() => {
    if (!nextEvent) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [nextEvent]);

  if (!nextEvent) return null;

  const diffMs = nextEvent.startMs - now;
  if (diffMs <= 0) return null;

  const { days, hours, mins, secs } = formatParts(diffMs);
  const ev = nextEvent.ev;
  const eventKey = ev.slug || ev.id || ev._id;

  return (
    <section
      ref={sectionRef}
      className="countdown-band editorial-reveal"
      aria-label="Next upcoming event countdown"
    >
      <div className="container countdown-band__inner">
        <div className="countdown-band__info">
          <span className="eyebrow">NEXT UPCOMING EVENT</span>
          <h2 className="countdown-band__title">{ev.title}</h2>
          <p className="countdown-band__meta">
            {[ev.displayDate || ev.dateRange, ev.venue].filter(Boolean).join(" · ")}
          </p>
        </div>

        <div className="countdown-band__timer" aria-live="off">
          {[
            [days, "Days"],
            [hours, "Hrs"],
            [mins, "Min"],
            [secs, "Sec"],
          ].map(([val, label]) => (
            <div key={label} className="countdown-unit">
              <strong>{String(val).padStart(2, "0")}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <Link to={`/events/${eventKey}`} className="btn btn--primary">
          View Event
          <ArrowRightIcon size={15} />
        </Link>
      </div>
    </section>
  );
}
