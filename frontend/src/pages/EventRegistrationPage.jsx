import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeftIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import QrPassBox from "../components/QrPassBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";
import {
  formatIstDeadline,
  isRegistrationClosed,
} from "../utils/eventTiming.js";

export default function EventRegistrationPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const initialTeamCode = (searchParams.get("teamCode") || "").trim();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [existingReg, setExistingReg] = useState(null);
  const [submittedReg, setSubmittedReg] = useState(null);
  const [meetingLink, setMeetingLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [teamMode, setTeamMode] = useState(
    initialTeamCode ? "join" : "individual"
  );
  const [teamName, setTeamName] = useState("");
  const [teamCode, setTeamCode] = useState(initialTeamCode);
  const [teamSummary, setTeamSummary] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    organization: "Veer Surendra Sai University of Technology (VSSUT), Burla",
    branchDept: "",
    yearOrDesignation: "",
    rollNumber: "",
    platformHandle: "",
    sessionPreference: "",
    attendanceConfirmed: false,
    idCardAcknowledged: false,
    logisticsNotes: "",
    customResponses: {},
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      apiRequest(`/api/events/${encodeURIComponent(id)}`),
      apiRequest(`/api/events/${encodeURIComponent(id)}/registrations/me`),
    ])
      .then(([evRes, statusRes]) => {
        if (!active) return;
        const ev = evRes?.item || null;
        setEvent(ev);
        if (statusRes?.registered && statusRes.registration) {
          setExistingReg(statusRes.registration);
          if (statusRes.meetingLink) setMeetingLink(statusRes.meetingLink);
        }
        // Initialize customResponses defaults
        if (ev && Array.isArray(ev.customFields)) {
          const initial = {};
          ev.customFields.forEach((f) => {
            initial[f.id] = f.type === "checkbox" ? false : "";
          });
          setForm((prev) => ({ ...prev, customResponses: initial }));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load event registration.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const setCustomValue = (fieldId, value) => {
    setForm((prev) => ({
      ...prev,
      customResponses: {
        ...prev.customResponses,
        [fieldId]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest(
        `/api/events/${encodeURIComponent(id)}/registrations`,
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );
      if (teamMode === "create" && teamName.trim()) {
        try {
          const teamRes = await apiRequest("/api/teams", {
            method: "POST",
            body: { eventId: event?._id || id, name: teamName.trim() },
          });
          if (teamRes?.team) setTeamSummary(teamRes.team);
        } catch {
          // Registration succeeded; user can also manage team on event page
        }
      } else if (teamMode === "join" && teamCode.trim()) {
        try {
          const joinRes = await apiRequest(
            `/api/teams/join-code/${encodeURIComponent(teamCode.trim())}`,
            { method: "POST" }
          );
          if (joinRes?.team) setTeamSummary(joinRes.team);
        } catch {
          // Registration succeeded; user can retry joining on event page
        }
      }
      if (res?.meetingLink) setMeetingLink(res.meetingLink);
      setSubmittedReg(res.registration);
    } catch (err) {
      if (err.status === 409 && err.data?.registration) {
        setExistingReg(err.data.registration);
      } else {
        setError(err.message || "Registration failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="events-page">
        <section className="section section--transparent">
          <div className="container">
            <p className="loading-text">Loading registration form…</p>
          </div>
        </section>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="events-page">
        <section className="section section--transparent">
          <div className="container events-empty">
            <div className="events-empty__card">
              <h2>Event Not Found</h2>
              <p>{error || "The requested event could not be found."}</p>
              <Link to="/events" className="btn btn--primary">
                <ArrowLeftIcon size={15} />
                Back to Events
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const mode =
    event.mode === "Online"
      ? "Online"
      : event.mode === "Hybrid"
      ? "Hybrid"
      : "Offline";
  const customFields = Array.isArray(event.customFields)
    ? [...event.customFields].sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  const confirmed = submittedReg || existingReg;
  const closed = isRegistrationClosed(event);
  const deadlineLabel = formatIstDeadline(event.registrationDeadline);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow={`EVENT REGISTRATION · ${mode.toUpperCase()}`}
        title={event.title}
        description={
          event.displayDate || event.dateRange
            ? `${event.displayDate || event.dateRange}${event.time ? ` · ${event.time}` : ""}`
            : "Complete the form below to confirm your registration."
        }
        cardLabel="MODE & VENUE"
        cardTitle={mode}
        cardText={
          mode === "Online"
            ? "Meeting link will be emailed to registered participants."
            : event.venue || "VSSUT Campus, Burla"
        }
      />

      <section className="section section--transparent">
        <div className="container reg-page-container">
          <Link to={`/events/${event.slug || event._id}`} className="event-detail__back">
            <ArrowLeftIcon size={14} />
            Back to Event Details
          </Link>

          {confirmed ? (
            <div className="panel-card reg-confirm-card">
              <span className="eyebrow">
                {submittedReg ? "REGISTRATION CONFIRMED" : "ALREADY REGISTERED"}
              </span>
              <h2 className="panel-card__title">
                {submittedReg
                  ? "You are registered for this event!"
                  : "You have already registered for this event."}
              </h2>
              <p className="section-subtitle">
                {mode === "Online"
                  ? `The meeting link and joining instructions will be sent to ${confirmed.email}.`
                  : `We look forward to seeing you at ${event.venue || "VSSUT Campus, Burla"}.`}
              </p>

              <div className="reg-summary-grid">
                <div>
                  <span className="card-kicker">NAME</span>
                  <strong>{confirmed.fullName}</strong>
                </div>
                <div>
                  <span className="card-kicker">EMAIL</span>
                  <strong>{confirmed.email}</strong>
                </div>
                <div>
                  <span className="card-kicker">PHONE</span>
                  <strong>{confirmed.phone}</strong>
                </div>
                <div>
                  <span className="card-kicker">ORGANIZATION</span>
                  <strong>{confirmed.organization}</strong>
                </div>
                <div>
                  <span className="card-kicker">REGISTERED ON</span>
                  <strong>
                    {confirmed.createdAt
                      ? new Date(confirmed.createdAt).toLocaleString()
                      : "Just now"}
                  </strong>
                </div>
              </div>

              {mode !== "Offline" && meetingLink && (
                <div className="editor-subcard" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <span className="card-kicker">MEETING LINK</span>
                    <div style={{ wordBreak: "break-all", fontSize: "0.9rem" }}>
                      {meetingLink}
                    </div>
                  </div>
                  <a
                    href={meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary btn--sm"
                  >
                    Join Meeting →
                  </a>
                </div>
              )}

              {mode !== "Online" && (
                <QrPassBox
                  eventId={event._id || id}
                  initialToken={confirmed.qrToken || ""}
                  initialCheckedIn={Boolean(confirmed.checkedIn)}
                />
              )}

              {teamSummary && (
                <div className="editor-subcard" style={{ marginTop: "0.75rem" }}>
                  <strong>Team Confirmed: {teamSummary.name}</strong>{" "}
                  {teamSummary.inviteCode && (
                    <span>
                      (Invite Code: <code>{teamSummary.inviteCode}</code>)
                    </span>
                  )}
                </div>
              )}

              <div className="form-actions">
                <Link to="/events" className="btn btn--primary">
                  Browse More Events
                </Link>
              </div>
            </div>
          ) : closed ? (
            <div className="panel-card reg-confirm-card">
              <span className="eyebrow">REGISTRATION CLOSED</span>
              <h2 className="panel-card__title">
                {deadlineLabel
                  ? `Registration closed on ${deadlineLabel}.`
                  : "Registration is no longer open for this event."}
              </h2>
              <p className="section-subtitle">
                Check out upcoming and live events from IEEE VSSUT Student Branch.
              </p>
              <Link to="/events" className="btn btn--primary">
                View All Events
              </Link>
            </div>
          ) : (
            <form className="panel-card auth-form" onSubmit={handleSubmit}>
              <div className="unstop-stepper" aria-label="Registration steps">
                <span className="unstop-step is-active">1. Participation</span>
                <span className="unstop-step is-active">2. Details</span>
                <span className="unstop-step">3. Confirmation</span>
              </div>
              <span className="eyebrow">PARTICIPANT DETAILS</span>
              <h2 className="panel-card__title">Complete Your Registration</h2>

              <div className="unstop-mode-box">
                <span className="card-kicker">PARTICIPATION TYPE</span>
                <div className="unstop-mode-pills" role="radiogroup" aria-label="Participation type">
                  <button
                    type="button"
                    className={`admin-role-pill ${teamMode === "individual" ? "is-active" : ""}`}
                    onClick={() => setTeamMode("individual")}
                  >
                    Individual
                  </button>
                  <button
                    type="button"
                    className={`admin-role-pill ${teamMode === "create" ? "is-active" : ""}`}
                    onClick={() => setTeamMode("create")}
                  >
                    Create a Team
                  </button>
                  <button
                    type="button"
                    className={`admin-role-pill ${teamMode === "join" ? "is-active" : ""}`}
                    onClick={() => setTeamMode("join")}
                  >
                    Join via Code
                  </button>
                </div>

                {teamMode === "create" && (
                  <div className="form-field" style={{ marginTop: "0.65rem" }}>
                    <label htmlFor="unstop-team-name">Team Name</label>
                    <input
                      id="unstop-team-name"
                      type="text"
                      required
                      placeholder="Enter your team name…"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                    />
                  </div>
                )}

                {teamMode === "join" && (
                  <div className="form-field" style={{ marginTop: "0.65rem" }}>
                    <label htmlFor="unstop-team-code">Team Invite Code</label>
                    <input
                      id="unstop-team-code"
                      type="text"
                      required
                      placeholder="Paste team invite code (e.g. 1D45838E7F59)…"
                      value={teamCode}
                      onChange={(e) => setTeamCode(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {error && (
                <div className="alert alert--error" role="alert">
                  {error}
                </div>
              )}

              <div className="editor-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-full-name">Full Name *</label>
                  <input
                    id="reg-full-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-email">Email Address *</label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-phone">Phone / WhatsApp Number *</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-org">College / Organization Name *</label>
                  <input
                    id="reg-org"
                    type="text"
                    required
                    value={form.organization}
                    onChange={(e) =>
                      setForm({ ...form, organization: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-branch">Branch / Department</label>
                  <input
                    id="reg-branch"
                    type="text"
                    placeholder="e.g. ETC, CSE, EE"
                    value={form.branchDept}
                    onChange={(e) =>
                      setForm({ ...form, branchDept: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-year">
                    Year of Study / Designation
                  </label>
                  <input
                    id="reg-year"
                    type="text"
                    placeholder="e.g. 2nd Year / Faculty"
                    value={form.yearOrDesignation}
                    onChange={(e) =>
                      setForm({ ...form, yearOrDesignation: e.target.value })
                    }
                  />
                </div>

                <div className="form-field editor-span-2">
                  <label htmlFor="reg-roll">
                    Registration / Roll Number (optional)
                  </label>
                  <input
                    id="reg-roll"
                    type="text"
                    placeholder="e.g. 2402070001"
                    value={form.rollNumber}
                    onChange={(e) =>
                      setForm({ ...form, rollNumber: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Mode-Specific Details */}
              <div className="editor-subcard">
                <span className="card-kicker">
                  {mode === "Online"
                    ? "ONLINE EVENT DETAILS"
                    : mode === "Hybrid"
                    ? "HYBRID EVENT DETAILS (ONLINE + IN-PERSON)"
                    : "OFFLINE EVENT DETAILS"}
                </span>

                {mode !== "Offline" && (
                  <>
                    <div className="alert alert--info">
                      The meeting link and access instructions will be sent to
                      your registered email address (<strong>{form.email || "your email"}</strong>).
                    </div>
                    <div className="editor-grid-2">
                      <div className="form-field">
                        <label htmlFor="reg-handle">
                          Platform / Account Handle (optional)
                        </label>
                        <input
                          id="reg-handle"
                          type="text"
                          placeholder="e.g. Zoom / Meet / Discord ID"
                          value={form.platformHandle}
                          onChange={(e) =>
                            setForm({ ...form, platformHandle: e.target.value })
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="reg-session">
                          Preferred Time Slot / Session (optional)
                        </label>
                        <input
                          id="reg-session"
                          type="text"
                          placeholder="e.g. Morning / Afternoon"
                          value={form.sessionPreference}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              sessionPreference: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                {mode !== "Offline" && meetingLink && (
                <div className="editor-subcard" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <span className="card-kicker">MEETING LINK</span>
                    <div style={{ wordBreak: "break-all", fontSize: "0.9rem" }}>
                      {meetingLink}
                    </div>
                  </div>
                  <a
                    href={meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary btn--sm"
                  >
                    Join Meeting →
                  </a>
                </div>
              )}

              {mode !== "Online" && (
                  <>
                    <p className="reg-venue-note">
                      <PinIcon size={14} />
                      <span>
                        <strong>Venue:</strong>{" "}
                        {event.venue || "VSSUT Campus, Burla"}
                      </span>
                    </p>
                    <label className="admin-perm-check">
                      <input
                        type="checkbox"
                        required
                        checked={form.attendanceConfirmed}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            attendanceConfirmed: e.target.checked,
                          })
                        }
                      />
                      <span>
                        I confirm my in-person attendance at the venue above. *
                      </span>
                    </label>
                    <label className="admin-perm-check">
                      <input
                        type="checkbox"
                        checked={form.idCardAcknowledged}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            idCardAcknowledged: e.target.checked,
                          })
                        }
                      />
                      <span>
                        I acknowledge that I should carry my valid Student /
                        Institutional ID card.
                      </span>
                    </label>
                    <div className="form-field">
                      <label htmlFor="reg-notes">
                        Logistics / Dietary Notes (optional)
                      </label>
                      <textarea
                        id="reg-notes"
                        rows={2}
                        placeholder="Any accessibility, seating, or dietary requirements"
                        value={form.logisticsNotes}
                        onChange={(e) =>
                          setForm({ ...form, logisticsNotes: e.target.value })
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Dynamic Custom Fields */}
              {customFields.length > 0 && (
                <div className="editor-subcard">
                  <span className="card-kicker">ADDITIONAL QUESTIONS</span>
                  <div className="editor-grid-2">
                    {customFields.map((field) => {
                      const val =
                        form.customResponses?.[field.id] ??
                        (field.type === "checkbox" ? false : "");

                      if (field.type === "checkbox") {
                        return (
                          <div key={field.id} className="editor-span-2">
                            <label className="admin-perm-check">
                              <input
                                type="checkbox"
                                required={field.required}
                                checked={Boolean(val)}
                                onChange={(e) =>
                                  setCustomValue(field.id, e.target.checked)
                                }
                              />
                              <span>
                                {field.label}
                                {field.required ? " *" : ""}
                              </span>
                            </label>
                          </div>
                        );
                      }

                      return (
                        <div key={field.id} className="form-field">
                          <label htmlFor={`cf-resp-${field.id}`}>
                            {field.label}
                            {field.required ? " *" : ""}
                          </label>
                          {field.type === "select" ? (
                            <select
                              id={`cf-resp-${field.id}`}
                              required={field.required}
                              value={val}
                              onChange={(e) =>
                                setCustomValue(field.id, e.target.value)
                              }
                            >
                              <option value="">Select an option…</option>
                              {(field.options || []).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={`cf-resp-${field.id}`}
                              type={
                                field.type === "url"
                                  ? "url"
                                  : field.type === "email"
                                  ? "email"
                                  : field.type === "number"
                                  ? "number"
                                  : "text"
                              }
                              required={field.required}
                              placeholder={
                                field.type === "url" ? "https://..." : ""
                              }
                              value={val}
                              onChange={(e) =>
                                setCustomValue(field.id, e.target.value)
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn--primary"
                disabled={submitting}
              >
                {submitting ? "Submitting Registration…" : "Submit Registration"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
