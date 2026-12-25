import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "../components/Icons.jsx";
import PageTicker from "../components/PageTicker.jsx";
import QrPassBox from "../components/QrPassBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getEventFeedbackUrl } from "../data/eventFeedback.js";
import { apiRequest } from "../services/api.js";
import {
  computeEventStatus,
  formatIstDeadline,
  isRegistrationClosed,
} from "../utils/eventTiming.js";

function EventImageSlider({ images, title, intervalMs = 5000 }) {
  const validImages = useMemo(
    () => (images || []).filter((img) => img && img.url),
    [images]
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [images]);

  useEffect(() => {
    if (paused || validImages.length <= 1) return undefined;
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % validImages.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, validImages.length, intervalMs]);

  if (validImages.length === 0) return null;

  const current = validImages[index] || validImages[0];
  const goPrev = () =>
    setIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
  const goNext = () =>
    setIndex((prev) => (prev + 1) % validImages.length);

  return (
    <section className="event-detail__gallery" aria-label="Event photos">
      <div className="container">
        <div
          className="event-gallery-slider"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="event-gallery-slider__head">
            <div>
              <span className="card-kicker">EVENT GALLERY</span>
              <h2 className="event-gallery-slider__title">Event Highlights</h2>
            </div>
            {validImages.length > 1 && (
              <div className="event-gallery-slider__controls">
                <span className="event-gallery-slider__counter">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(validImages.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  className="event-gallery-slider__btn"
                  onClick={goPrev}
                  aria-label="Previous event image"
                >
                  <ArrowLeftIcon size={16} />
                </button>
                <button
                  type="button"
                  className="event-gallery-slider__btn"
                  onClick={goNext}
                  aria-label="Next event image"
                >
                  <ArrowRightIcon size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="event-gallery-slider__stage">
            <img
              src={current.url}
              alt={current.caption || `${title} photo ${index + 1}`}
              className="event-gallery-slider__img"
              loading="lazy"
            />
            {current.caption && (
              <p className="event-gallery-slider__caption">{current.caption}</p>
            )}
          </div>

          {validImages.length > 1 && (
            <div className="event-gallery-slider__dots" role="tablist" aria-label="Event image slides">
              {validImages.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`View image ${i + 1}`}
                  className={`event-gallery-slider__dot ${
                    i === index ? "is-active" : ""
                  }`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function EventCommunityExtras({ event }) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const teamCodeParam = (searchParams.get("teamCode") || "").trim();
  const [announcements, setAnnouncements] = useState([]);
  const [pass, setPass] = useState(null);
  const [teams, setTeams] = useState([]);
  const [teamName, setTeamName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [teamMsg, setTeamMsg] = useState("");
  const [joiningByCode, setJoiningByCode] = useState(false);

  useEffect(() => {
    if (!event?._id) return undefined;
    let active = true;
    apiRequest(`/api/announcements/event/${event._id}`)
      .then((d) => {
        if (active && Array.isArray(d?.items)) setAnnouncements(d.items);
      })
      .catch(() => {});

    if (user) {
      apiRequest(`/api/events/${event._id}/registrations/pass`)
        .then((d) => {
          if (active && d?.pass) setPass(d.pass);
        })
        .catch(() => {});
      apiRequest(`/api/teams/event/${event._id}`)
        .then((d) => {
          if (active && Array.isArray(d?.items)) setTeams(d.items);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [event?._id, user]);

  const myTeam = user
    ? teams.find((t) =>
        (t.members || []).some((m) => String(m.userId) === String(user.id))
      )
    : null;

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setTeamMsg("");
    try {
      const d = await apiRequest("/api/teams", {
        method: "POST",
        body: { eventId: event._id, name: teamName },
      });
      if (d?.team) {
        setTeams((prev) => [d.team, ...prev]);
        setTeamName("");
        setTeamMsg("Team created!");
      }
    } catch (err) {
      setTeamMsg(err.message || "Could not create team.");
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!myTeam) return;
    setTeamMsg("");
    try {
      await apiRequest(`/api/teams/${myTeam._id}/invite`, {
        method: "POST",
        body: { email: inviteEmail },
      });
      setInviteEmail("");
      setTeamMsg("Invite sent!");
    } catch (err) {
      setTeamMsg(err.message || "Could not send invite.");
    }
  };

  const handleCopyInviteLink = async () => {
    if (!myTeam?.inviteCode || typeof window === "undefined") return;
    const url = `${window.location.origin}/events/${encodeURIComponent(
      event.slug || event._id
    )}?teamCode=${encodeURIComponent(myTeam.inviteCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setTeamMsg("Team invite link copied! Share it with your teammates.");
    } catch {
      setTeamMsg(`Share this invite link: ${url}`);
    }
  };

  const handleJoinByCode = async () => {
    if (!teamCodeParam) return;
    setJoiningByCode(true);
    setTeamMsg("");
    try {
      const res = await apiRequest(
        `/api/teams/join-code/${encodeURIComponent(teamCodeParam)}`,
        { method: "POST" }
      );
      if (res?.team) {
        setTeams((prev) => {
          const exists = prev.some((t) => t._id === res.team._id);
          return exists
            ? prev.map((t) => (t._id === res.team._id ? res.team : t))
            : [res.team, ...prev];
        });
        setTeamMsg(
          res.alreadyMember
            ? `You are already in team ${res.team.name}.`
            : `Joined team ${res.team.name}!`
        );
        const next = new URLSearchParams(searchParams);
        next.delete("teamCode");
        setSearchParams(next, { replace: true });
      }
    } catch (err) {
      setTeamMsg(err.message || "Could not join team.");
    } finally {
      setJoiningByCode(false);
    }
  };

  if (announcements.length === 0 && !pass && !teamCodeParam) return null;

  return (
    <section className="section section--transparent event-extras">
      <div className="container event-extras__grid">
        {announcements.length > 0 && (
          <div className="panel-card">
            <span className="card-kicker">ANNOUNCEMENTS</span>
            <h3 className="panel-card__title">Event Updates</h3>
            <div className="event-extras__list">
              {announcements.map((a) => (
                <div key={a._id} className="editor-subcard">
                  <strong>{a.title}</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>{a.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {pass && (
          <div className="panel-card">
            {event.mode !== "Online" ? (
              <>
                <span className="card-kicker">PARTICIPANT PASS</span>
                <h3 className="panel-card__title">Your Event QR Pass</h3>
                <QrPassBox
                  eventId={event._id}
                  initialToken={pass.qrToken}
                  initialCheckedIn={Boolean(pass.checkedIn)}
                />
              </>
            ) : (
              <>
                <span className="card-kicker">PARTICIPATION</span>
                <h3 className="panel-card__title">Team &amp; Registration</h3>
              </>
            )}

            <div className="event-team-section">
              {myTeam ? (
                <div className="editor-subcard event-team-card">
                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <strong>Team: {myTeam.name}</strong>{" "}
                      <span className="event-team-card__code">
                        (Code: <code>{myTeam.inviteCode}</code>)
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={handleCopyInviteLink}
                    >
                      Copy Invite Link
                    </button>
                  </div>
                  <p className="event-team-card__members">
                    Members:{" "}
                    {(myTeam.members || [])
                      .map((m) => m.name || m.email)
                      .join(", ")}
                  </p>
                  {String(myTeam.leaderId) === String(user?.id) && (
                    <form onSubmit={handleInvite} className="event-team-form">
                      <input
                        type="email"
                        required
                        className="event-team-form__input"
                        placeholder="Teammate email…"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="btn btn--secondary btn--sm event-team-form__btn"
                      >
                        Send Team Invite
                      </button>
                    </form>
                  )}
                </div>
              ) : teamCodeParam ? (
                <div className="editor-subcard event-team-card" style={{ display: "grid", gap: "0.6rem" }}>
                  <div>
                    <strong>Team Invitation</strong>{" "}
                    <span className="event-team-card__code">
                      (Code: <code>{teamCodeParam}</code>)
                    </span>
                  </div>
                  {user ? (
                    <div>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        disabled={joiningByCode}
                        onClick={handleJoinByCode}
                      >
                        {joiningByCode ? "Joining…" : "Accept & Join Team"}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Link to="/login" className="btn btn--primary btn--sm">
                        Sign In to Join Team
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleCreateTeam} className="event-team-form">
                  <input
                    type="text"
                    required
                    className="event-team-form__input"
                    placeholder="Create a team name…"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn--secondary btn--sm event-team-form__btn"
                  >
                    Create Team
                  </button>
                </form>
              )}
              {teamMsg && <p className="event-team-msg">{teamMsg}</p>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/api/events/${encodeURIComponent(id)}`)
      .then((res) => {
        if (active) {
          setEvent(res?.item || null);
        }
      })
      .catch(() => {
        if (active) {
          setEvent(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (!event && loading) {
    return (
      <section className="section section--white">
        <div className="container">
          <p className="loading-text">Loading event details…</p>
        </div>
      </section>
    );
  }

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
  const effectiveStatus = computeEventStatus(event);
  const regClosed = isRegistrationClosed(event);
  const deadlineLabel = formatIstDeadline(event.registrationDeadline);

  return (
    <div className="events-page event-detail">
      <div className="event-detail__strip" aria-hidden="true">
        <div className="container event-detail__strip-inner">
          <span>{effectiveStatus === "past" ? "ARCHIVE ENTRY" : "EVENT BRIEFING"}</span>
          <span>◆</span>
          <span>IEEE VSSUT STUDENT BRANCH</span>
          <span>◆</span>
          <span>{event.displayDate || event.dateRange}</span>
        </div>
      </div>

      <section className="event-detail__hero">
        <div
          className="events-hero__orb events-hero__orb--left"
          aria-hidden="true"
        />
        <div
          className="events-hero__orb events-hero__orb--right"
          aria-hidden="true"
        />
        <div className="container event-detail__hero-container">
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
                  <strong>{event.displayDate || event.dateRange}</strong>
                </div>
                <div className="event-detail__meta-box event-detail__meta-box--outline">
                  <span>SCHEDULE</span>
                  <strong>{event.time || "TBA"}</strong>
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
                <div
                  className={`event-detail__poster-placeholder event-poster-card--${event.theme || "navy"}`}
                >
                  <span>{event.shortLabel || "IEEE VSSUT SB"}</span>
                  <strong>{event.title}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="event-detail__body">
        <div className="container event-detail__body-grid">
          <aside className="event-detail__sidebar">
            <div className="event-detail__side-item">
              <span className="card-kicker">EVENT STATUS</span>
              <strong className="event-detail__status-val">{effectiveStatus}</strong>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">MODE</span>
              <strong>{event.mode || "Offline"}</strong>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">VENUE</span>
              <strong>{event.venue}</strong>
            </div>
            <div className="event-detail__side-item">
              <span className="card-kicker">ORGANISED BY</span>
              <div className="event-detail__badges">
                {(event.managedBy || []).map((group) => (
                  <span key={group} className="event-detail__badge">
                    {group}
                  </span>
                ))}
              </div>
            </div>
            {(event.coordinator || event.contact) && (
              <div className="event-detail__side-item">
                <span className="card-kicker">CONTACT</span>
                <strong>{event.coordinator || event.contact}</strong>
              </div>
            )}
          </aside>

          <div className="event-detail__briefing">
            <span className="eyebrow">EVENT OVERVIEW</span>
            <p className="event-detail__desc">{event.description}</p>

            <div className="event-detail__reg-box">
              {effectiveStatus === "past" ? (
                <>
                  <span className="card-kicker">REGISTRATION STATUS</span>
                  <strong>Event Completed · Archive Entry</strong>
                  <p>
                    This event has concluded. Check the Events directory for
                    upcoming workshops, seminars, and competitions.
                  </p>
                  {getEventFeedbackUrl(event) && (
                    <a
                      href={getEventFeedbackUrl(event)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--primary"
                    >
                      Give feedback
                      <ArrowUpRightIcon size={15} />
                    </a>
                  )}
                </>
              ) : regClosed ? (
                <>
                  <span className="card-kicker">REGISTRATION CLOSED</span>
                  <strong>Registration Window Closed</strong>
                  <p>
                    {deadlineLabel
                      ? `Registration closed on ${deadlineLabel}.`
                      : "Registration is currently closed for this event."}
                  </p>
                </>
              ) : event.registrationEnabled !== false ? (
                <>
                  <span className="card-kicker">
                    REGISTRATION OPEN · {(event.mode || "Offline").toUpperCase()}
                  </span>
                  <strong>Reserve your spot</strong>
                  {deadlineLabel && (
                    <p>
                      Registration closes: <strong>{deadlineLabel}</strong>
                    </p>
                  )}
                  <p>
                    {event.mode === "Online"
                      ? "Sign in and register—the meeting link will be emailed to you."
                      : `Sign in and confirm your attendance for ${event.venue || "VSSUT Campus, Burla"}.`}
                  </p>
                  <Link
                    to={`/events/${event.slug || event._id}/register`}
                    className="btn btn--primary"
                  >
                    Register Now
                    <ArrowUpRightIcon size={15} />
                  </Link>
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
                  <p>
                    Follow IEEE VSSUT Student Branch updates for registration
                    details.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <EventCommunityExtras event={event} />

      <EventImageSlider images={event.images} title={event.title} />

      <PageTicker label={event.shortLabel || "Event Briefing"} />
    </div>
  );
}
