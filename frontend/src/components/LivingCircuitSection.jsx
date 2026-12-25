import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons.jsx";
import { computeEventStatus } from "../utils/eventTiming.js";
import { useSectionScrollVar } from "../utils/scrollMotion.js";

/**
 * Living Circuit:
 * Grows from a central "IEEE VSSUT" root node, with one branch per organiser
 * (managedBy), leaves for past events, glowing buds for upcoming & live events,
 * interactive event details on selection, and an accessible List View toggle.
 */
export default function LivingCircuitSection({ events = [] }) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.92, endOffset: 0.3 });

  const [viewMode, setViewMode] = useState("circuit"); // "circuit" | "list"
  const [selectedId, setSelectedId] = useState(null);

  const branches = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      const effectiveStatus = computeEventStatus(ev) || ev.status || "upcoming";
      const organisers =
        Array.isArray(ev.managedBy) && ev.managedBy.length > 0
          ? ev.managedBy
          : ["IEEE VSSUT Student Branch"];

      for (const org of organisers) {
        const key = String(org || "IEEE VSSUT Student Branch").trim();
        if (!map.has(key)) map.set(key, []);
        map.get(key).push({ ...ev, effectiveStatus });
      }
    }
    return Array.from(map.entries()).map(([organiser, items]) => ({
      organiser,
      items,
    }));
  }, [events]);

  const allNodes = useMemo(
    () =>
      events.map((ev) => ({
        ...ev,
        effectiveStatus: computeEventStatus(ev) || ev.status || "upcoming",
      })),
    [events]
  );

  const selectedEvent = useMemo(() => {
    if (!allNodes.length) return null;
    return (
      allNodes.find((e) => (e._id || e.slug || e.title) === selectedId) ||
      allNodes[0]
    );
  }, [allNodes, selectedId]);

  const activeKey = selectedEvent
    ? selectedEvent._id || selectedEvent.slug || selectedEvent.title
    : null;

  return (
    <section
      id="living-circuit"
      ref={sectionRef}
      className="section section--white living-circuit"
      aria-labelledby="living-circuit-heading"
    >
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <span className="eyebrow">CHAPTER ECOSYSTEM</span>
            <h2 id="living-circuit-heading" className="section-heading">
              Living Circuit
            </h2>
            <p className="section-subtitle">
              One branch per organising unit—glowing buds mark live and upcoming
              events, while leaves mark completed milestones.
            </p>
          </div>

          <div
            className="living-circuit__toggle"
            role="group"
            aria-label="Living Circuit display mode"
          >
            <button
              type="button"
              className={`events-filter-pill ${
                viewMode === "circuit" ? "events-filter-pill--active" : ""
              }`}
              aria-pressed={viewMode === "circuit"}
              onClick={() => setViewMode("circuit")}
            >
              Circuit View
            </button>
            <button
              type="button"
              className={`events-filter-pill ${
                viewMode === "list" ? "events-filter-pill--active" : ""
              }`}
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              List View
            </button>
          </div>
        </div>

        <div className="living-circuit__layout">
          <div className="living-circuit__canvas">
            <div className="living-circuit__root">
              <span className="living-circuit__root-pulse" aria-hidden="true" />
              <strong>IEEE VSSUT</strong>
              <span>{branches.length} Organiser Branch{branches.length === 1 ? "" : "es"}</span>
            </div>

            {branches.length === 0 ? (
              <div className="panel-card" style={{ marginTop: "1.25rem" }}>
                <p className="section-subtitle">
                  Organiser branches and event nodes will grow here once events
                  are published.
                </p>
              </div>
            ) : viewMode === "circuit" ? (
              <div className="living-circuit__branches">
                {branches.map((branch, bIdx) => (
                  <div
                    key={branch.organiser}
                    className="living-circuit__branch"
                    style={{ "--branch-idx": bIdx }}
                  >
                    <div className="living-circuit__branch-stem" aria-hidden="true" />
                    <div className="living-circuit__branch-head">
                      <span className="living-circuit__org-dot" aria-hidden="true" />
                      <strong>{branch.organiser}</strong>
                      <span className="living-circuit__org-count">
                        {branch.items.length}
                      </span>
                    </div>

                    <div className="living-circuit__nodes" role="list">
                      {branch.items.map((ev) => {
                        const key = ev._id || ev.slug || ev.title;
                        const isBud =
                          ev.effectiveStatus === "live" ||
                          ev.effectiveStatus === "upcoming";
                        const isSelected = key === activeKey;
                        return (
                          <button
                            key={`${branch.organiser}-${key}`}
                            type="button"
                            role="listitem"
                            className={`living-circuit__node ${
                              isBud
                                ? "living-circuit__node--bud"
                                : "living-circuit__node--leaf"
                            } ${isSelected ? "is-selected" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedId(key)}
                          >
                            <span
                              className="living-circuit__node-shape"
                              aria-hidden="true"
                            />
                            <span className="living-circuit__node-label">
                              {ev.title}
                            </span>
                            <span className="living-circuit__node-status">
                              {ev.effectiveStatus}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="living-circuit__list">
                {branches.map((branch) => (
                  <div key={branch.organiser} className="living-circuit__list-group">
                    <h3 className="living-circuit__list-org">{branch.organiser}</h3>
                    <div className="living-circuit__list-items">
                      {branch.items.map((ev) => {
                        const key = ev._id || ev.slug || ev.title;
                        const isSelected = key === activeKey;
                        return (
                          <button
                            key={`${branch.organiser}-list-${key}`}
                            type="button"
                            className={`living-circuit__list-row ${
                              isSelected ? "is-selected" : ""
                            }`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedId(key)}
                          >
                            <span>
                              <strong>{ev.title}</strong>
                              <small>
                                {ev.displayDate || ev.dateRange || "TBA"}
                                {ev.venue ? ` · ${ev.venue}` : ""}
                              </small>
                            </span>
                            <span
                              className={`event-status-pill event-status-pill--${ev.effectiveStatus}`}
                            >
                              {ev.effectiveStatus}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedEvent && (
            <aside
              className="panel-card living-circuit__detail"
              aria-label="Selected event details"
            >
              <span className="card-kicker">
                {selectedEvent.effectiveStatus === "past"
                  ? "LEAF · PAST EVENT"
                  : "GLOWING BUD · ACTIVE EVENT"}
              </span>
              <h3 className="panel-card__title">{selectedEvent.title}</h3>
              <p className="living-circuit__detail-meta">
                {[
                  selectedEvent.displayDate || selectedEvent.dateRange,
                  selectedEvent.venue,
                ]
                  .filter(Boolean)
                  .join(" · ") || "IEEE VSSUT Student Branch"}
              </p>
              {selectedEvent.managedBy?.length > 0 && (
                <div className="event-detail__badges">
                  {selectedEvent.managedBy.map((org) => (
                    <span key={org} className="event-detail__badge">
                      {org}
                    </span>
                  ))}
                </div>
              )}
              {selectedEvent.description && (
                <p className="living-circuit__detail-desc">
                  {selectedEvent.description}
                </p>
              )}
              <Link
                to={`/events/${selectedEvent.slug || selectedEvent._id}`}
                className="btn btn--primary btn--sm"
              >
                View Event Details
                <ArrowRightIcon size={15} />
              </Link>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
